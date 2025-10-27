import React from 'react';
import { Link, Shield, CheckCircle, Search } from 'lucide-react';

const BlockchainVerificationTab: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Link className="w-6 h-6 text-blue-500" />
        <div>
          <h2 className="text-2xl font-bold">Blockchain Verification</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Verify data integrity using blockchain technology
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Data explorer */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Data Explorer</h3>
              <div className="flex items-center space-x-2">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by hash or timestamp..."
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
                />
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-2">Timestamp</th>
                    <th className="text-left py-2">Location</th>
                    <th className="text-left py-2">CO₂ Level</th>
                    <th className="text-left py-2">Hash</th>
                    <th className="text-left py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100 dark:border-gray-700">
                    <td className="py-2">14:32:15</td>
                    <td className="py-2">29.8660, 77.8946</td>
                    <td className="py-2">456 PPM</td>
                    <td className="py-2 font-mono text-xs">a1b2c3d4...</td>
                    <td className="py-2">
                      <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-xs">
                        Verify
                      </button>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-700">
                    <td className="py-2">14:27:10</td>
                    <td className="py-2">29.8665, 77.8950</td>
                    <td className="py-2">432 PPM</td>
                    <td className="py-2 font-mono text-xs">e5f6g7h8...</td>
                    <td className="py-2">
                      <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-xs">
                        Verify
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div className="mt-4 text-center text-gray-500 dark:text-gray-400">
              <p>Full verification system will be implemented in task 12</p>
            </div>
          </div>
        </div>

        {/* Verification stats */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Shield className="w-5 h-5 text-green-500" />
              <h3 className="font-semibold">Verification Status</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Total Records:</span>
                <span className="font-medium">1,247</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Verified:</span>
                <span className="font-medium text-green-500">1,245</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Pending:</span>
                <span className="font-medium text-yellow-500">2</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Failed:</span>
                <span className="font-medium text-red-500">0</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center space-x-3 mb-3">
              <CheckCircle className="w-5 h-5 text-blue-500" />
              <h3 className="font-semibold">Latest Verification</h3>
            </div>
            <div className="space-y-2">
              <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="flex items-center space-x-2 mb-1">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="font-medium text-green-800 dark:text-green-300">Verified</span>
                </div>
                <div className="text-sm text-green-600 dark:text-green-400">
                  Hash: a1b2c3d4e5f6g7h8...
                </div>
                <div className="text-xs text-green-500 dark:text-green-400">
                  Block: #12,847 | Gas: 21,000
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="font-semibold mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors">
                Verify Latest Data
              </button>
              <button className="w-full bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-colors">
                Download Certificate
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlockchainVerificationTab;