import { onRequest } from 'firebase-functions/v2/https';
import { Timestamp } from 'firebase-admin/firestore';
import { db } from './index';
import { withCors } from './utils/cors';

/**
 * HTTP function to get analytics data from the last 24 hours
 * GET /getAnalytics
 */
export const getAnalytics = onRequest(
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

      // Calculate 24 hours ago timestamp
      const twentyFourHoursAgo = new Date();
      twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);
      const cutoffTimestamp = Timestamp.fromDate(twentyFourHoursAgo);

      // Query sensor data from last 24 hours
      const sensorDataQuery = await db.collection('sensor_data')
        .where('timestamp', '>=', cutoffTimestamp)
        .orderBy('timestamp', 'desc')
        .get();

      // Query alerts from last 24 hours
      const alertsQuery = await db.collection('alerts')
        .where('timestamp', '>=', cutoffTimestamp)
        .get();

      // Query blockchain transactions from last 24 hours
      const blockchainQuery = await db.collection('blockchain_transactions')
        .where('timestamp', '>=', cutoffTimestamp)
        .get();

      // Process sensor data for analytics
      const sensorReadings = sensorDataQuery.docs.map(doc => doc.data());
      const co2Levels = sensorReadings.map(reading => reading.co2_level).filter(level => typeof level === 'number');
      const batteryLevels = sensorReadings.map(reading => reading.battery_percent).filter(level => typeof level === 'number');

      // Calculate CO₂ statistics
      const co2Stats = co2Levels.length > 0 ? {
        average: Math.round((co2Levels.reduce((sum, level) => sum + level, 0) / co2Levels.length) * 100) / 100,
        maximum: Math.max(...co2Levels),
        minimum: Math.min(...co2Levels),
        count: co2Levels.length
      } : {
        average: 0,
        maximum: 0,
        minimum: 0,
        count: 0
      };

      // Calculate battery statistics
      const batteryStats = batteryLevels.length > 0 ? {
        average: Math.round((batteryLevels.reduce((sum, level) => sum + level, 0) / batteryLevels.length) * 100) / 100,
        minimum: Math.min(...batteryLevels),
        count: batteryLevels.length
      } : {
        average: 0,
        minimum: 0,
        count: 0
      };

      // Process alerts by severity
      const alerts = alertsQuery.docs.map(doc => doc.data());
      const alertStats = {
        total: alerts.length,
        critical: alerts.filter(alert => alert.severity === 'CRITICAL').length,
        warning: alerts.filter(alert => alert.severity === 'WARNING').length,
        danger: alerts.filter(alert => alert.severity === 'DANGER').length,
        acknowledged: alerts.filter(alert => alert.acknowledged === true).length,
        unacknowledged: alerts.filter(alert => alert.acknowledged === false).length
      };

      // Process blockchain transactions
      const transactions = blockchainQuery.docs.map(doc => doc.data());
      const blockchainStats = {
        total_transactions: transactions.length,
        confirmed: transactions.filter(tx => tx.status === 'confirmed').length,
        pending: transactions.filter(tx => tx.status === 'pending').length,
        failed: transactions.filter(tx => tx.status === 'failed').length,
        verification_rate: transactions.length > 0 
          ? Math.round((transactions.filter(tx => tx.status === 'confirmed').length / transactions.length) * 100)
          : 0
      };

      // Calculate hourly distribution for the last 24 hours
      const hourlyData = Array.from({ length: 24 }, (_, i) => {
        const hour = new Date();
        hour.setHours(hour.getHours() - i);
        const hourStart = new Date(hour);
        hourStart.setMinutes(0, 0, 0);
        const hourEnd = new Date(hourStart);
        hourEnd.setHours(hourEnd.getHours() + 1);

        const hourReadings = sensorReadings.filter(reading => {
          const readingTime = reading.timestamp.toDate();
          return readingTime >= hourStart && readingTime < hourEnd;
        });

        const hourCo2Levels = hourReadings.map(r => r.co2_level).filter(l => typeof l === 'number');
        
        return {
          hour: hourStart.getHours(),
          timestamp: hourStart.toISOString(),
          readings_count: hourReadings.length,
          average_co2: hourCo2Levels.length > 0 
            ? Math.round((hourCo2Levels.reduce((sum, level) => sum + level, 0) / hourCo2Levels.length) * 100) / 100
            : 0,
          max_co2: hourCo2Levels.length > 0 ? Math.max(...hourCo2Levels) : 0,
          min_co2: hourCo2Levels.length > 0 ? Math.min(...hourCo2Levels) : 0
        };
      }).reverse(); // Reverse to get chronological order

      // Prepare analytics response
      const analytics = {
        period: '24_hours',
        generated_at: new Date().toISOString(),
        data_points: {
          total_sensor_readings: sensorReadings.length,
          total_alerts: alerts.length,
          total_blockchain_transactions: transactions.length
        },
        co2_analytics: co2Stats,
        battery_analytics: batteryStats,
        alert_analytics: alertStats,
        blockchain_analytics: blockchainStats,
        hourly_distribution: hourlyData,
        summary: {
          air_quality_status: co2Stats.average <= 400 ? 'Good' : 
                             co2Stats.average <= 600 ? 'Moderate' : 
                             co2Stats.average <= 800 ? 'Poor' : 'Hazardous',
          most_active_hour: hourlyData.reduce((max, hour) => 
            hour.readings_count > max.readings_count ? hour : max, 
            hourlyData[0]
          ),
          data_integrity_score: blockchainStats.verification_rate
        }
      };

      res.status(200).json(analytics);

    } catch (error: any) {
      console.error('Error in getAnalytics:', error);
      
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to generate analytics data'
      });
    }
  })
);