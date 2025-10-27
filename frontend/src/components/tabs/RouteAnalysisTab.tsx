import React from 'react';
import { Route, TrendingUp, Navigation } from 'lucide-react';

const RouteAnalysisTab: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Route className="w-6 h-6 text-green-500" />
        <div>
          <h2 className="text-2xl font-bold">Route Analysis</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Optimize flight paths and analyze route efficiency
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Route comparison */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold mb-4">Route Comparison</h3>
          <div className="h-64 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Navigation className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                Split-screen route comparison will be implemented in task 11
              </p>
            </div>
          </div>
        </div>

        {/* Efficiency metrics */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center space-x-3 mb-3">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <h3 className="font-semibold">Efficiency Score</h3>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-500 mb-2">A+</div>
              <div className="text-2xl font-semibold mb-1">95%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Excellent Efficiency</div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="font-semibold mb-3">Route Metrics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Optimal Distance:</span>
                <span className="font-medium">2.4 km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Actual Distance:</span>
                <span className="font-medium">2.5 km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Time Saved:</span>
                <span className="font-medium text-green-500">3.2 min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Energy Saved:</span>
                <span className="font-medium text-green-500">12%</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="font-semibold mb-3">Carbon Impact</h3>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500 mb-1">-15g</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">CO₂ Reduction</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteAnalysisTab;