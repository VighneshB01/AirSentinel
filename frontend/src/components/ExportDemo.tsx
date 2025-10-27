import React, { useState } from 'react';
import { exportToCSV, generatePDFReport, sendEmailSummary } from '../utils/exportUtils';

interface ExportDemoProps {
  className?: string;
}

// Sample drone data for demo
const sampleDrones = [
  { id: 'DRONE-001', lat: 29.8660, lng: 77.8946, status: 'active', battery: 85, co2: 420, altitude: 75, speed: 12 },
  { id: 'DRONE-002', lat: 29.8670, lng: 77.8950, status: 'active', battery: 92, co2: 380, altitude: 68, speed: 15 },
  { id: 'DRONE-003', lat: 29.8650, lng: 77.8940, status: 'warning', battery: 45, co2: 520, altitude: 82, speed: 8 },
  { id: 'DRONE-004', lat: 29.8680, lng: 77.8960, status: 'active', battery: 78, co2: 410, altitude: 71, speed: 14 },
  { id: 'DRONE-005', lat: 29.8640, lng: 77.8930, status: 'critical', battery: 15, co2: 680, altitude: 45, speed: 5 }
];

const sampleAnalytics = {
  totalDrones: 5,
  activeDrones: 3,
  warningDrones: 1,
  criticalDrones: 1,
  lockedDrones: 0,
  avgBattery: 63,
  avgCO2: 482,
  flightEfficiency: 94.2,
  batteryOptimization: 87.8,
  routeAccuracy: 91.5,
  co2Monitored: '2.4 tons',
  areasCovered: '12.8 km²',
  flightHours: '156.2 hrs',
  energySaved: '34.7 kWh',
  carbonReduction: '-18.3%'
};

export const ExportDemo: React.FC<ExportDemoProps> = ({ className = '' }) => {
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const handleExport = async (type: 'csv' | 'pdf' | 'email') => {
    setIsExporting(type);
    
    try {
      switch (type) {
        case 'csv':
          exportToCSV(sampleDrones);
          break;
        case 'pdf':
          await generatePDFReport(sampleDrones, sampleAnalytics);
          break;
        case 'email':
          await sendEmailSummary(sampleDrones, sampleAnalytics);
          break;
      }
    } catch (error) {
      console.error(`Export ${type} failed:`, error);
    } finally {
      setTimeout(() => setIsExporting(null), 2000);
    }
  };

  return (
    <div className={`bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl shadow-xl p-8 border border-slate-200 ${className}`}>
      <div className="mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          📊 Export & Reports Demo
        </h2>
        <p className="text-slate-600">
          Test the export functionality with sample drone data from IIT Roorkee campus monitoring
        </p>
      </div>

      {/* Sample Data Preview */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200 mb-8">
        <h3 className="text-xl font-bold text-slate-800 mb-4">📋 Sample Data Preview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sampleDrones.map((drone) => (
            <div key={drone.id} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <div className="font-bold text-slate-800 mb-2">{drone.id}</div>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600">Status:</span>
                  <span className={`font-medium ${
                    drone.status === 'active' ? 'text-green-600' :
                    drone.status === 'warning' ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {drone.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Battery:</span>
                  <span className="font-medium">{drone.battery}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">CO₂:</span>
                  <span className="font-medium">{drone.co2} PPM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Location:</span>
                  <span className="font-mono text-xs">{drone.lat.toFixed(4)}, {drone.lng.toFixed(4)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Export Buttons */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-slate-800">🚀 Try Export Functions</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* CSV Export */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">📊</div>
              <h4 className="text-lg font-bold text-slate-800">CSV Export</h4>
              <p className="text-sm text-slate-600 mt-2">
                Download raw data with 24 hours of historical readings
              </p>
            </div>
            <button
              onClick={() => handleExport('csv')}
              disabled={isExporting === 'csv'}
              className={`w-full px-4 py-3 rounded-xl font-bold transition-all duration-300 ${
                isExporting === 'csv'
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 transform hover:scale-105'
              } text-white shadow-lg`}
            >
              {isExporting === 'csv' ? '⏳ Exporting...' : '📊 Export CSV'}
            </button>
          </div>

          {/* PDF Report */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">📄</div>
              <h4 className="text-lg font-bold text-slate-800">PDF Report</h4>
              <p className="text-sm text-slate-600 mt-2">
                Generate comprehensive analytics report with charts
              </p>
            </div>
            <button
              onClick={() => handleExport('pdf')}
              disabled={isExporting === 'pdf'}
              className={`w-full px-4 py-3 rounded-xl font-bold transition-all duration-300 ${
                isExporting === 'pdf'
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 transform hover:scale-105'
              } text-white shadow-lg`}
            >
              {isExporting === 'pdf' ? '⏳ Generating...' : '📄 Generate PDF'}
            </button>
          </div>

          {/* Email Summary */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">📧</div>
              <h4 className="text-lg font-bold text-slate-800">Email Summary</h4>
              <p className="text-sm text-slate-600 mt-2">
                Send daily summary with key metrics via email
              </p>
            </div>
            <button
              onClick={() => handleExport('email')}
              disabled={isExporting === 'email'}
              className={`w-full px-4 py-3 rounded-xl font-bold transition-all duration-300 ${
                isExporting === 'email'
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 transform hover:scale-105'
              } text-white shadow-lg`}
            >
              {isExporting === 'email' ? '⏳ Preparing...' : '📧 Email Summary'}
            </button>
          </div>
        </div>

        {/* Features List */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
          <h4 className="text-lg font-bold text-slate-800 mb-4">✨ Export Features</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="font-semibold text-blue-600 mb-2">📊 CSV Export Includes:</div>
              <ul className="space-y-1 text-slate-600">
                <li>• Historical sensor data (24h)</li>
                <li>• GPS coordinates & timestamps</li>
                <li>• Battery & performance metrics</li>
                <li>• Environmental readings</li>
                <li>• Flight path data</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold text-green-600 mb-2">📄 PDF Report Contains:</div>
              <ul className="space-y-1 text-slate-600">
                <li>• Executive summary</li>
                <li>• Performance analytics</li>
                <li>• Environmental impact</li>
                <li>• Drone status table</li>
                <li>• Professional formatting</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold text-purple-600 mb-2">📧 Email Summary Has:</div>
              <ul className="space-y-1 text-slate-600">
                <li>• Key performance metrics</li>
                <li>• System status overview</li>
                <li>• Environmental impact data</li>
                <li>• Individual drone status</li>
                <li>• Ready-to-send format</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportDemo;