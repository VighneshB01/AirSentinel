import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { FieldValue } from 'firebase-admin/firestore';
import { db } from './index';

/**
 * Firestore trigger function that runs when new sensor data is added
 * Generates blockchain transaction and updates the sensor data document
 */
export const onSensorDataAdded = onDocumentCreated(
  'sensor_data/{docId}',
  async (event) => {
    try {
      const snapshot = event.data;
      if (!snapshot) {
        console.error('No data associated with the event');
        return;
      }

      const docId = event.params.docId;
      const sensorData = snapshot.data();

      console.log(`Processing new sensor data: ${docId}`);

      // Generate blockchain transaction ID (simulated for now)
      const txId = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const blockNumber = Math.floor(Math.random() * 1000000) + 1000000; // Simulated block number

      // Create blockchain transaction document
      const blockchainTransaction = {
        tx_id: txId,
        block_number: blockNumber,
        data_hash: sensorData.data_hash,
        sensor_data_id: docId,
        timestamp: FieldValue.serverTimestamp(),
        gas_used: '21000', // Standard gas for simple transaction
        status: 'confirmed'
      };

      // Store blockchain transaction
      await db.collection('blockchain_transactions').add(blockchainTransaction);

      // Update original sensor data document with transaction info
      await db.collection('sensor_data').doc(docId).update({
        tx_id: txId,
        verified: true,
        blockchain_confirmed_at: FieldValue.serverTimestamp()
      });

      console.log(`Blockchain transaction created: ${txId} for sensor data: ${docId}`);

    } catch (error) {
      console.error('Error in onSensorDataAdded trigger:', error);
      
      // Try to update the document with error status
      try {
        const docId = event.params.docId;
        await db.collection('sensor_data').doc(docId).update({
          verified: false,
          blockchain_error: error instanceof Error ? error.message : 'Unknown error',
          blockchain_error_at: FieldValue.serverTimestamp()
        });
      } catch (updateError) {
        console.error('Failed to update document with error status:', updateError);
      }
    }
  }
);