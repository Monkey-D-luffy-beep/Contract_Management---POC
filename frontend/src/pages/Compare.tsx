import { useState, useEffect } from 'react';
import { GitCompare, ArrowRight, Check, AlertTriangle } from 'lucide-react';
import { getSOWs, compareSOWs } from '../lib/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { cn, formatCurrency } from '../lib/utils';
import type { SOW, Comparison } from '../types';

export function ComparePage() {
  const [sows, setSOWs] = useState<SOW[]>([]);
  const [sow1Id, setSow1Id] = useState<string>('');
  const [sow2Id, setSow2Id] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSOWs = async () => {
      try {
        const data = await getSOWs();
        setSOWs(data);
      } catch (err) {
        console.error('Failed to fetch SOWs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSOWs();
  }, []);

  const handleCompare = async () => {
    if (!sow1Id || !sow2Id) return;
    
    try {
      setComparing(true);
      setError(null);
      const result = await compareSOWs(sow1Id, sow2Id);
      setComparison(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Comparison failed');
    } finally {
      setComparing(false);
    }
  };

  const getSelectedSOW = (id: string) => sows.find(s => s.id === id);

  const renderChangeValue = (value: unknown): string => {
    if (Array.isArray(value)) {
      return value.map(v => {
        if (typeof v === 'object' && v !== null && 'profile' in v && 'rate' in v) {
          return `${(v as { profile: string; rate: number }).profile}: ${formatCurrency((v as { profile: string; rate: number }).rate)}`;
        }
        return String(v);
      }).join(', ');
    }
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    return String(value);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
          <GitCompare className="h-8 w-8 text-primary-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Compare SOWs</h1>
        <p className="mt-2 text-gray-600">
          Select two SOW documents to identify material changes between versions
        </p>
      </div>

      {/* Selection Panel */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          {/* SOW 1 Selector */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Original SOW (Old)
            </label>
            <select
              value={sow1Id}
              onChange={(e) => setSow1Id(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              disabled={loading}
            >
              <option value="">Select SOW...</option>
              {sows.map((sow) => (
                <option key={sow.id} value={sow.id} disabled={sow.id === sow2Id}>
                  {sow.sow_number} - {sow.client_name}
                </option>
              ))}
            </select>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <ArrowRight className="h-6 w-6 text-gray-400" />
          </div>

          {/* SOW 2 Selector */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              New SOW (Revised)
            </label>
            <select
              value={sow2Id}
              onChange={(e) => setSow2Id(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              disabled={loading}
            >
              <option value="">Select SOW...</option>
              {sows.map((sow) => (
                <option key={sow.id} value={sow.id} disabled={sow.id === sow1Id}>
                  {sow.sow_number} - {sow.client_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={handleCompare}
            disabled={!sow1Id || !sow2Id || comparing}
            className={cn(
              'inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors',
              sow1Id && sow2Id && !comparing
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            )}
          >
            {comparing ? (
              <>
                <LoadingSpinner size="sm" />
                Comparing...
              </>
            ) : (
              <>
                <GitCompare className="h-5 w-5" />
                Compare Documents
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* Comparison Results */}
      {comparison && (
        <div className="space-y-6">
          {/* Summary */}
          <div className={cn(
            'rounded-xl p-6 border',
            comparison.has_changes
              ? 'bg-amber-50 border-amber-200'
              : 'bg-green-50 border-green-200'
          )}>
            <div className="flex items-center gap-3">
              {comparison.has_changes ? (
                <>
                  <AlertTriangle className="h-8 w-8 text-amber-600" />
                  <div>
                    <h3 className="text-lg font-semibold text-amber-800">
                      Material Changes Detected
                    </h3>
                    <p className="text-amber-700">
                      {comparison.changes.length} change{comparison.changes.length > 1 ? 's' : ''} found between the documents
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <Check className="h-8 w-8 text-green-600" />
                  <div>
                    <h3 className="text-lg font-semibold text-green-800">
                      No Material Changes
                    </h3>
                    <p className="text-green-700">
                      The documents are essentially the same
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Side by Side Comparison */}
          {(sow1Id && sow2Id) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Old SOW */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h4 className="text-sm font-medium text-gray-500 mb-2">Original</h4>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {getSelectedSOW(sow1Id)?.sow_number}
                </h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Client:</dt>
                    <dd className="text-gray-900">{getSelectedSOW(sow1Id)?.client_name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Start Date:</dt>
                    <dd className="text-gray-900">{getSelectedSOW(sow1Id)?.effective_start_date}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">End Date:</dt>
                    <dd className="text-gray-900">{getSelectedSOW(sow1Id)?.effective_end_date}</dd>
                  </div>
                </dl>
              </div>

              {/* New SOW */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h4 className="text-sm font-medium text-gray-500 mb-2">Revised</h4>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {getSelectedSOW(sow2Id)?.sow_number}
                </h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Client:</dt>
                    <dd className="text-gray-900">{getSelectedSOW(sow2Id)?.client_name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Start Date:</dt>
                    <dd className="text-gray-900">{getSelectedSOW(sow2Id)?.effective_start_date}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">End Date:</dt>
                    <dd className="text-gray-900">{getSelectedSOW(sow2Id)?.effective_end_date}</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {/* Changes List */}
          {comparison.has_changes && comparison.changes.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Changes</h3>
              <div className="space-y-4">
                {comparison.changes.map((change, index) => (
                  <div
                    key={index}
                    className={cn(
                      'p-4 rounded-lg border',
                      change.type === 'added' && 'bg-green-50 border-green-200',
                      change.type === 'removed' && 'bg-red-50 border-red-200',
                      change.type === 'modified' && 'bg-amber-50 border-amber-200'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className={cn(
                        'px-2 py-0.5 rounded text-xs font-medium',
                        change.type === 'added' && 'bg-green-200 text-green-800',
                        change.type === 'removed' && 'bg-red-200 text-red-800',
                        change.type === 'modified' && 'bg-amber-200 text-amber-800'
                      )}>
                        {change.type.toUpperCase()}
                      </span>
                      <span className="font-medium text-gray-900">{change.field}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Old Value:</span>
                        <p className="text-gray-900 mt-1 font-mono bg-white p-2 rounded">
                          {renderChangeValue(change.oldValue)}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">New Value:</span>
                        <p className="text-gray-900 mt-1 font-mono bg-white p-2 rounded">
                          {renderChangeValue(change.newValue)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!comparison && !comparing && sows.length < 2 && (
        <div className="bg-gray-50 rounded-xl p-8 text-center">
          <p className="text-gray-600">
            You need at least 2 SOW documents to compare. Upload more documents first.
          </p>
        </div>
      )}
    </div>
  );
}
