import { onRequest } from 'firebase-functions/v2/https';
import { db } from './index';
import { validateDataId } from './utils/validation';
import { calculateSHA256, createDataString } from './utils/hash';
import { withCors } from './utils/cors';

/**
 * HTTP function to verify data integrity using blockchain
 * GET /verifyData?data_id=xxx
 */
export const verifyData = onRequest(
  { cors: true },
  withCors(async (req, res) => {
    try {
      // Only allow GET requests
      if (req.method !== 'GET') {
        res.status(405).json({ 
          error: 'Method not allowed',
          message: 'Only GET requests are supported'
        });
        return;
      }

      // Validate data_id parameter
      const dataId = validateDataId(req.query.data_id);

      // Retrieve sensor data document
      const sensorDoc = await db.collection('sensor_data').doc(dataId).get();
      
      if (!sensorDoc.exists) {
        res.status(404).json({
          error: 'Data not found',
          message: `No sensor data found with ID: ${dataId}`
        });
        return;
      }

      const sensorData = sensorDoc.data()!;

      // Recalculate hash from raw data
      const dataString = createDataString({
        device_id: sensorData.device_id,
        latitude: sensorData.latitude,
        longitude: sensorData.longitude,
        co2_level: sensorData.co2_level,
        battery_percent: sensorData.battery_percent
      });
      const recalculatedHash = calculateSHA256(dataString);

      // Get blockchain transaction if available
      let blockchainTransaction = null;
      if (sensorData.tx_id) {
        const txQuery = await db.collection('blockchain_transactions')
          .where('sensor_data_id', '==', dataId)
          .limit(1)
          .get();
        
        if (!txQuery.empty) {
          blockchainTransaction = txQuery.docs[0].data();
        }
      }

      // Compare hashes
      const originalHash = sensorData.data_hash;
      const hashesMatch = originalHash === recalculatedHash;
      
      // Verify blockchain transaction exists and matches
      const blockchainVerified = blockchainTransaction && 
        blockchainTransaction.data_hash === originalHash &&
        blockchainTransaction.status === 'confirmed';

      // Determine overall verification status
      const verified = hashesMatch && blockchainVerified;

      // Prepare verification result
      const verificationResult = {
        verified,
        data_id: dataId,
        original_hash: originalHash,
        recalculated_hash: recalculatedHash,
        hashes_match: hashesMatch,
        blockchain_tx: sensorData.tx_id || null,
        blockchain_verified: blockchainVerified,
        blockchain_status: blockchainTransaction?.status || 'not_found',
        message: verified 
          ? 'Data integrity verified successfully' 
          : 'Data integrity verification failed',
        timestamp: new Date().toISOString(),
        sensor_data: {
          device_id: sensorData.device_id,
          timestamp: sensorData.timestamp,
          location: {
            latitude: sensorData.latitude,
            longitude: sensorData.longitude
          },
          co2_level: sensorData.co2_level,
          battery_percent: sensorData.battery_percent
        }
      };

      res.status(200).json(verificationResult);

    } catch (error: any) {
      console.error('Error in verifyData:', error);
      
      // Handle validation errors
      if (error.message.includes('data_id is required')) {
        res.status(400).json({
          error: 'Invalid request',
          message: error.message,
          usage: 'GET /verifyData?data_id=<document_id>'
        });
        return;
      }

      // Handle other errors
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to verify data integrity'
      });
    }
  })
);