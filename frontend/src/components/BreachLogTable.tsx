import React, { useState, useMemo } from 'react';
import { 
  Clock, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Filter,
  Search,
  Download,
  Eye
} from 'lucide-react';
import { Alert } from '../types';
import { formatCoordinates } from '../utils/mapConfig';

interface BreachLogTableProps {
  alerts: Alert[];
  loading?: boolean;
  onViewLocation?: (alert: Alert) => void;
  onAcknowledgeAlert?: (alertId: string) => void;
}

type SeverityFilter = 'all' | 'CRITICAL' | 'DANGER' | 'WARNING';
type StatusFilter = 'all' | 'acknowledged' | 'unacknowledged';

const BreachLogTable: React.FC<BreachLogTableProps> = ({
  alerts,
  loading = false,
  onViewLocation,
  onAcknowledgeAlert
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<'timestamp' | 'severity' | 'location'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Filter and sort alerts
  const filteredAndSortedAlerts = useMemo(() => {
    let filtered = alerts.filter(alert => {
      // Search filter
      const matchesSearch = searchTerm === '' || 
        alert.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.alert_id.toLowerCase().includes(searchTerm.toLowerCase());

      // Severity filter
      const matchesSeverity = severityFilter === 'all' || alert.severity === severityFilter;

      // Status filter
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'acknowledged' && alert.acknowledged) ||
        (statusFilter === 'unacknowledged' && !alert.acknowledged);

      return matchesSearch && matchesSeverity && matchesStatus;
    });

    // Sort alerts
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'timestamp':
          comparison = a.timestamp.toDate().getTime() - b.timestamp.toDate().getTime();
          break;
        case 'severity':
          const severityOrder = { 'CRITICAL': 3, 'DANGER': 2, 'WARNING': 1 };
          comparison = severityOrder[a.severity] - severityOrder[b.severity];
          break;
        case 'location':
          comparison = a.location.latitude - b.location.latitude;
          break;
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return filtered;
  }, [alerts, searchTerm, severityFilter, statusFilter, sortBy, sortOrder]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      case 'DANGER': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20';
      case 'WARNING': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return <XCircle className="w-4 h-4" />;
      case 'DANGER': return <AlertTriangle className="w-4 h-4" />;
      case 'WARNING': return <AlertTriangle className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const exportToCSV = () => {
    const headers = ['Time', 'Severity', 'Message', 'Location', 'CO2 Level', 'Status'];
    const csvData = filteredAndSortedAlerts.map(alert => [
      alert.timestamp.toDate().toLocaleString(),
      alert.severity,
      alert.message,
      formatCoordinates(alert.location.latitude, alert.location.longitude),
      `${alert.co2_level} PPM`,
      alert.acknowledged ? 'Acknowledged' : 'Pending'
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `breach-log-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Historical Breach Log</h3>
          <button
            onClick={exportToCSV}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-gray-700 text-sm"
            />
          </div>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as SeverityFilter)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-gray-700 text-sm"
          >
            <option value="all">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="DANGER">Danger</option>
            <option value="WARNING">Warning</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-gray-700 text-sm"
          >
            <option value="all">All Status</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="unacknowledged">Unacknowledged</option>
          </select>

          {/* Sort */}
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field as typeof sortBy);
              setSortOrder(order as typeof sortOrder);
            }}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-gray-700 text-sm"
          >
            <option value="timestamp-desc">Newest First</option>
            <option value="timestamp-asc">Oldest First</option>
            <option value="severity-desc">Severity High-Low</option>
            <option value="severity-asc">Severity Low-High</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {filteredAndSortedAlerts.length === 0 ? (
          <div className="text-center py-12">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-2">
              No breach alerts found
            </h3>
            <p className="text-gray-500 dark:text-gray-500">
              {searchTerm || severityFilter !== 'all' || statusFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'All geofences are secure'}
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Severity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  CO₂ Level
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredAndSortedAlerts.map((alert) => (
                <tr key={alert.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <div>
                        <div className="font-medium">
                          {alert.timestamp.toDate().toLocaleDateString()}
                        </div>
                        <div className="text-gray-500">
                          {alert.timestamp.toDate().toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                      {getSeverityIcon(alert.severity)}
                      <span>{alert.severity}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="max-w-xs truncate" title={alert.message}>
                      {alert.message}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="font-mono text-xs">
                        {formatCoordinates(alert.location.latitude, alert.location.longitude)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`font-medium ${
                      alert.co2_level > 800 ? 'text-red-600' :
                      alert.co2_level > 600 ? 'text-orange-600' :
                      alert.co2_level > 400 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {alert.co2_level} PPM
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {alert.acknowledged ? (
                      <div className="flex items-center space-x-1 text-green-600">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm">Acknowledged</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1 text-orange-600">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">Pending</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center space-x-2">
                      {onViewLocation && (
                        <button
                          onClick={() => onViewLocation(alert)}
                          className="text-blue-600 hover:text-blue-800 p-1"
                          title="View on map"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                      {!alert.acknowledged && onAcknowledgeAlert && (
                        <button
                          onClick={() => onAcknowledgeAlert(alert.id!)}
                          className="text-green-600 hover:text-green-800 p-1"
                          title="Acknowledge alert"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer */}
      {filteredAndSortedAlerts.length > 0 && (
        <div className="px-6 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>
              Showing {filteredAndSortedAlerts.length} of {alerts.length} alerts
            </span>
            <span>
              {filteredAndSortedAlerts.filter(a => !a.acknowledged).length} unacknowledged
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default BreachLogTable;