import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Eye, ChevronDown, AlertTriangle } from 'lucide-react';
import { getSOWs, updateSOWStatus, getExpiringSoon } from '../lib/api';
import { StatusBadge } from '../components/StatusBadge';
import { RenewalAlert } from '../components/RenewalAlert';
import { PageLoader } from '../components/LoadingSpinner';
import { cn, formatDate, allStatuses, getDaysUntilExpiry } from '../lib/utils';
import type { SOW, SOWStatus } from '../types';

export function DashboardPage() {
  const [sows, setSOWs] = useState<SOW[]>([]);
  const [expiringSoon, setExpiringSoon] = useState<SOW[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [sowsData, expiringData] = await Promise.all([
        getSOWs(),
        getExpiringSoon(30),
      ]);
      setSOWs(sowsData);
      setExpiringSoon(expiringData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusChange = async (sowId: string, newStatus: SOWStatus) => {
    try {
      await updateSOWStatus(sowId, newStatus);
      setSOWs(sows.map(sow => 
        sow.id === sowId ? { ...sow, status: newStatus } : sow
      ));
      setStatusDropdownOpen(null);
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  if (loading) return <PageLoader />;

  if (error) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <div className="text-red-500 mb-4">
          <AlertTriangle className="h-12 w-12 mx-auto" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to Load Dashboard</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={fetchData}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contract Dashboard</h1>
          <p className="text-gray-600">{sows.length} total contracts</p>
        </div>
        <button
          onClick={fetchData}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Expiring Soon Alert */}
      {expiringSoon.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <h3 className="font-semibold text-amber-800">
              {expiringSoon.length} contract{expiringSoon.length > 1 ? 's' : ''} expiring soon
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {expiringSoon.map(sow => (
              <Link
                key={sow.id}
                to={`/sow/${sow.id}`}
                className="inline-flex items-center gap-2 px-3 py-1 bg-white rounded-full text-sm border border-amber-300 hover:bg-amber-100"
              >
                <span className="font-medium">{sow.sow_number}</span>
                <span className="text-amber-700">
                  {getDaysUntilExpiry(sow.effective_end_date)} days left
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* SOW Table */}
      {sows.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No contracts yet</h3>
          <p className="text-gray-600 mb-4">Upload your first SOW document to get started</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Upload SOW
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SOW #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  End Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Alert
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sows.map((sow) => (
                <tr key={sow.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-medium text-gray-900">{sow.sow_number}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-gray-900">{sow.client_name || 'Unknown'}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap relative">
                    <div className="relative">
                      <button
                        onClick={() => setStatusDropdownOpen(statusDropdownOpen === sow.id ? null : sow.id)}
                        className="flex items-center gap-1"
                      >
                        <StatusBadge status={sow.status} />
                        <ChevronDown className="h-4 w-4 text-gray-400" />
                      </button>
                      
                      {statusDropdownOpen === sow.id && (
                        <div className="absolute z-10 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
                          {allStatuses.map((status) => (
                            <button
                              key={status}
                              onClick={() => handleStatusChange(sow.id, status)}
                              className={cn(
                                'block w-full text-left px-4 py-2 text-sm hover:bg-gray-100',
                                sow.status === status && 'bg-gray-50 font-medium'
                              )}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {formatDate(sow.effective_start_date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {formatDate(sow.effective_end_date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <RenewalAlert endDate={sow.effective_end_date} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      to={`/sow/${sow.id}`}
                      className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
