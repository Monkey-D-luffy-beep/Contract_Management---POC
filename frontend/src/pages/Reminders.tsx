import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Calendar, AlertTriangle, Clock, CheckCircle, RefreshCw, Mail, ChevronRight } from 'lucide-react';
import { getExpiringSoon, getSOWs } from '../lib/api';
import { PageLoader } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate, getDaysUntilExpiry, cn } from '../lib/utils';
import type { SOW } from '../types';

export function RemindersPage() {
  const [expiringSoon, setExpiringSoon] = useState<SOW[]>([]);
  const [allContracts, setAllContracts] = useState<SOW[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDays, setSelectedDays] = useState(30);
  const [sendingReminder, setSendingReminder] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [selectedDays]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [expiringData, allData] = await Promise.all([
        getExpiringSoon(selectedDays),
        getSOWs(),
      ]);
      setExpiringSoon(expiringData);
      setAllContracts(allData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendReminder = async (sow: SOW) => {
    setSendingReminder(sow.id);
    // Simulate sending reminder (in production, this would call an API)
    await new Promise(resolve => setTimeout(resolve, 1000));
    alert(`Reminder sent for ${sow.sow_number} to ${sow.client_name}`);
    setSendingReminder(null);
  };

  const getUrgencyClass = (daysLeft: number) => {
    if (daysLeft <= 0) return 'bg-red-50 border-red-200';
    if (daysLeft <= 7) return 'bg-red-50 border-red-200';
    if (daysLeft <= 14) return 'bg-orange-50 border-orange-200';
    if (daysLeft <= 30) return 'bg-amber-50 border-amber-200';
    return 'bg-gray-50 border-gray-200';
  };

  const getUrgencyIcon = (daysLeft: number) => {
    if (daysLeft <= 0) return <AlertTriangle className="h-5 w-5 text-red-500" />;
    if (daysLeft <= 7) return <AlertTriangle className="h-5 w-5 text-red-500" />;
    if (daysLeft <= 14) return <Clock className="h-5 w-5 text-orange-500" />;
    return <Clock className="h-5 w-5 text-amber-500" />;
  };

  // Calculate stats
  const expiredCount = allContracts.filter(s => getDaysUntilExpiry(s.effective_end_date) <= 0).length;
  const criticalCount = allContracts.filter(s => {
    const days = getDaysUntilExpiry(s.effective_end_date);
    return days > 0 && days <= 7;
  }).length;
  const warningCount = allContracts.filter(s => {
    const days = getDaysUntilExpiry(s.effective_end_date);
    return days > 7 && days <= 30;
  }).length;

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="h-6 w-6 text-primary-600" />
            Renewal Reminders
          </h1>
          <p className="text-gray-600">Track and send reminders for expiring contracts</p>
        </div>
        <button
          onClick={fetchData}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Calendar className="h-5 w-5 text-gray-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{allContracts.length}</p>
              <p className="text-sm text-gray-500">Total Contracts</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{expiredCount}</p>
              <p className="text-sm text-gray-500">Expired</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-orange-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Clock className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-600">{criticalCount}</p>
              <p className="text-sm text-gray-500">Critical (≤7 days)</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-lg">
              <Bell className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">{warningCount}</p>
              <p className="text-sm text-gray-500">Warning (≤30 days)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-700">Show contracts expiring within:</span>
          <div className="flex gap-2">
            {[7, 14, 30, 60, 90].map(days => (
              <button
                key={days}
                onClick={() => setSelectedDays(days)}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-lg border transition-colors',
                  selectedDays === days
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                )}
              >
                {days} days
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Expiring Contracts List */}
      {expiringSoon.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No contracts expiring soon</h3>
          <p className="text-gray-600">
            All contracts are valid for more than {selectedDays} days
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {expiringSoon.map(sow => {
            const daysLeft = getDaysUntilExpiry(sow.effective_end_date);
            
            return (
              <div
                key={sow.id}
                className={cn(
                  'bg-white rounded-xl shadow-sm border p-6 transition-all hover:shadow-md',
                  getUrgencyClass(daysLeft)
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    {getUrgencyIcon(daysLeft)}
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900">{sow.sow_number}</h3>
                        <StatusBadge status={sow.status} />
                      </div>
                      <p className="text-gray-600 mb-2">{sow.client_name}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Expires: {formatDate(sow.effective_end_date)}
                        </span>
                        <span className={cn(
                          'font-medium',
                          daysLeft <= 0 ? 'text-red-600' :
                          daysLeft <= 7 ? 'text-red-600' :
                          daysLeft <= 14 ? 'text-orange-600' :
                          'text-amber-600'
                        )}>
                          {daysLeft <= 0 ? 'EXPIRED' : `${daysLeft} days left`}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleSendReminder(sow)}
                      disabled={sendingReminder === sow.id}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                    >
                      {sendingReminder === sow.id ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Mail className="h-4 w-4" />
                          Send Reminder
                        </>
                      )}
                    </button>
                    <Link
                      to={`/sow/${sow.id}`}
                      className="inline-flex items-center gap-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      View
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Renewal Calendar Preview */}
      <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-gray-400" />
          Upcoming Renewals Timeline
        </h2>
        <div className="space-y-3">
          {allContracts
            .filter(s => getDaysUntilExpiry(s.effective_end_date) > 0)
            .sort((a, b) => new Date(a.effective_end_date).getTime() - new Date(b.effective_end_date).getTime())
            .slice(0, 10)
            .map(sow => {
              const daysLeft = getDaysUntilExpiry(sow.effective_end_date);
              const percentage = Math.min(100, Math.max(0, (90 - daysLeft) / 90 * 100));
              
              return (
                <div key={sow.id} className="flex items-center gap-4">
                  <div className="w-32 text-sm text-gray-600 truncate">{sow.sow_number}</div>
                  <div className="flex-1">
                    <div className="h-6 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          daysLeft <= 7 ? 'bg-red-500' :
                          daysLeft <= 14 ? 'bg-orange-500' :
                          daysLeft <= 30 ? 'bg-amber-500' :
                          'bg-green-500'
                        )}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                  <div className="w-24 text-sm text-right">
                    <span className={cn(
                      'font-medium',
                      daysLeft <= 7 ? 'text-red-600' :
                      daysLeft <= 14 ? 'text-orange-600' :
                      daysLeft <= 30 ? 'text-amber-600' :
                      'text-green-600'
                    )}>
                      {daysLeft}d
                    </span>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
