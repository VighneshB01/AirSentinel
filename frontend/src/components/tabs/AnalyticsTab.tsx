import React from 'react';
import { BarChart3, TrendingUp, PieChart, Download } from 'lucide-react';

const AnalyticsTab: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <BarChart3 className="w-6 h-6 text-indigo-500" />
          <div>
            <h2 className="text-2xl font-bold">Analytics</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Environmental data trends and predictive insights
            </p>
          </div>
        </div>
        <button className="flex items-center space-x-2 bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg transition-colors">
          <Download className="w-4 h-4" />
          <span>Export Report</span>
        </button>
      </div>

      {/* Time period selector */}
      <div className="flex items-center space-x-4">
        <span className="text-sm font-medium">Time Period:</span>
        <div className="flex space-x-2">
          {['Last Hour', '6 Hours', '24 Hours', '7 Days'].map((period) => (
            <button
              key={period}
              className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                period === '24 Hours'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CO2 Trends Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <TrendingUp className="w-5 h-5 text-indigo-500" />
            <h3 className="text-lg font-semibold">CO₂ Trends</h3>
          </div>
          <div className="h-64 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                Time-series charts will be implemented in task 13
              </p>
            </div>
          </div>
        </div>

        {/* Zone Comparison */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <PieChart className="w-5 h-5 text-green-500" />
            <h3 className="text-lg font-semibold">Zone Comparison</h3>
          </div>
          <div className="h-64 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <PieChart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                Multi-zone comparison charts coming soon
              </p>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold mb-4">Key Metrics (24h)</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">456</div>
              <div className="text-sm text-blue-600 dark:text-blue-400">Avg CO₂ (PPM)</div>
            </div>
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">789</div>
              <div className="text-sm text-red-600 dark:text-red-400">Max CO₂ (PPM)</div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">321</div>
              <div className="text-sm text-green-600 dark:text-green-400">Min CO₂ (PPM)</div>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">1,247</div>
              <div className="text-sm text-purple-600 dark:text-purple-400">Total Readings</div>
            </div>
          </div>
        </div>

        {/* Predictions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold mb-4">Predictive Forecast</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div>
                <div className="font-medium">Next Hour</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Predicted CO₂ Level</div>
              </div>
              <div className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
                465 PPM
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <div>
                <div className="font-medium">Peak Time</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Expected highest levels</div>
              </div>
              <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                16:30 - 17:00
              </div>
            </div>
            <div className="text-center text-gray-500 dark:text-gray-400 text-sm">
              Predictions based on linear regression analysis
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsTab;