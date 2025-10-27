import { onRequest } from 'firebase-functions/v2/https';
import { FieldValue } from 'firebase-admin/firestore';
import { db } from './index';
import { validateSensorData } from './utils/validation';
import { calculateSHA256, createDataString } from './utils/hash';
import { withCors } from './utils/cors';

/**
 * HTTP function to receive and store sensor data
 * POST /receiveSensorData
 * Body: { device_id, latitude, longitude, co2_level, battery_percent }
 */
export const receiveSensorData = onRequest(
  { cors: true },
  withCors(async (req, res) => {
    try {
      // Only allow POST requests
      if (req.method !== 'POST') {
        res.status(405).json({ 
          error: 'Method not allowed',
          message: 'Only POST requests are supported'
        });
        return;
      }

      // Validate input data
      const validatedData = validateSensorData(req.body);
      
      // Create data string for hashing
      const dataString = createDataString(validatedData);
      const dataHash = calculateSHA256(dataString);

      // Prepare document data
      const sensorDocument = {
        ...validatedData,
        data_hash: dataHash,
        timestamp: FieldValue.serverTimestamp(),
        verified: false,
        created_at: FieldValue.serverTimestamp()
      };

      // Store in Firestore
      const docRef = await db.collection('sensor_data').add(sensorDocument);

      // Check if CO₂ level exceeds threshold (600 PPM) and create alert
      if (validatedData.co2_level > 600) {
        const alertDocument = {
          alert_id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          severity: validatedData.co2_level > 800 ? 'CRITICAL' : 'WARNING',
          message: `High CO₂ levels detected: ${validatedData.co2_level} PPM`,
          location: {
            latitude: validatedData.latitude,
            longitude: validatedData.longitude
          },
          co2_level: validatedData.co2_level,
          timestamp: FieldValue.serverTimestamp(),
          acknowledged: false,
          device_id: validatedData.device_id
        };

        await db.collection('alerts').add(alertDocument);
      }

      // Return success response
      res.status(200).json({
        success: true,
        doc_id: docRef.id,
        data_hash: dataHash,
        message: 'Sensor data stored successfully'
      });

    } catch (error: any) {
      console.error('Error in receiveSensorData:', error);
      
      // Handle validation errors
      if (error.message.includes('Validation failed')) {
        res.status(400).json({
          error: 'Invalid input data',
          message: error.message,
          required_fields: ['device_id', 'latitude', 'longitude', 'co2_level', 'battery_percent']
        });
        return;
      }

      // Handle other errors
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to process sensor data'
      });
    }
  })
);