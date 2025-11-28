import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { History, FileText, ArrowLeft, Clock, User, GitBranch, ArrowRight, Eye } from 'lucide-react';
import { getSOW, getStatusHistory } from '../lib/api';
import { PageLoader } from '../components/LoadingSpinner';
import { formatDate, cn } from '../lib/utils';
import type { SOW, SOWStatus } from '../types';

interface Version {
  id: string;
  version_number: string;
  created_at: string;
  created_by: string;
  changes: string[];
  status: SOWStatus;
  is_current: boolean;
}

export function VersionHistoryPage() {
  const { id } = useParams<{ id: string }>();
  const [sow, setSOW] = useState<SOW | null>(null);
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sowData, historyData] = await Promise.all([
        getSOW(id!),
        getStatusHistory(id!),
      ]);
      setSOW(sowData);
      
      // Generate versions from status history (in production, this would come from a versions table)
      const generatedVersions: Version[] = historyData.map((history, index) => ({
        id: history.id,
        version_number: `v${historyData.length - index}.0`,
        created_at: history.changed_at,
        created_by: 'System',
        changes: [`Status changed from ${history.old_status || 'Initial'} to ${history.new_status}`],
        status: history.new_status,
        is_current: index === 0,
      }));
      
      // Add initial version if no history
      if (generatedVersions.length === 0) {
        generatedVersions.push({
          id: 'initial',
          version_number: 'v1.0',
          created_at: sowData.created_at,
          created_by: 'System',
          changes: ['Initial upload', 'Contract data extracted from PDF'],
          status: 'Started',
          is_current: true,
        });
      }
      
      setVersions(generatedVersions);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleVersionSelection = (versionId: string) => {
    setSelectedVersions(prev => {
      if (prev.includes(versionId)) {
        return prev.filter(id => id !== versionId);
      }
      if (prev.length >= 2) {
        return [prev[1], versionId];
      }
      return [...prev, versionId];
    });
  };

  if (loading) return <PageLoader />;
  if (!sow) return <div className="text-center py-12 text-gray-500">Contract not found</div>;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link
          to={`/sow/${id}`}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Contract
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <History className="h-6 w-6 text-primary-600" />
          Version History
        </h1>
        <p className="text-gray-600">
          {sow.sow_number} - {sow.client_name}
        </p>
      </div>

      {/* Version Compare */}
      {selectedVersions.length === 2 && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-primary-700">
              <GitBranch className="h-5 w-5" />
              <span className="font-medium">Compare versions</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-primary-600">
                {versions.find(v => v.id === selectedVersions[0])?.version_number}
                <ArrowRight className="h-4 w-4 inline mx-2" />
                {versions.find(v => v.id === selectedVersions[1])?.version_number}
              </span>
              <button
                onClick={() => setSelectedVersions([])}
                className="text-sm text-primary-600 hover:text-primary-800"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Version Timeline */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="font-semibold text-gray-900">All Versions</h2>
          <p className="text-sm text-gray-500">Select two versions to compare</p>
        </div>
        
        <div className="divide-y divide-gray-100">
          {versions.map((version, index) => (
            <div
              key={version.id}
              className={cn(
                'px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer',
                selectedVersions.includes(version.id) && 'bg-primary-50 hover:bg-primary-50',
                version.is_current && 'bg-green-50'
              )}
              onClick={() => toggleVersionSelection(version.id)}
            >
              <div className="flex items-start gap-4">
                {/* Timeline indicator */}
                <div className="flex flex-col items-center">
                  <div className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium',
                    version.is_current ? 'bg-green-500 text-white' :
                    selectedVersions.includes(version.id) ? 'bg-primary-500 text-white' :
                    'bg-gray-200 text-gray-600'
                  )}>
                    {version.version_number.replace('v', '')}
                  </div>
                  {index < versions.length - 1 && (
                    <div className="w-0.5 h-8 bg-gray-200 mt-2" />
                  )}
                </div>
                
                {/* Version details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-semibold text-gray-900">{version.version_number}</span>
                    {version.is_current && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                        Current
                      </span>
                    )}
                    <span className={cn(
                      'px-2 py-0.5 text-xs font-medium rounded-full',
                      version.status === 'Started' ? 'bg-blue-100 text-blue-700' :
                      version.status === 'Reviewed' ? 'bg-amber-100 text-amber-700' :
                      version.status === 'Approved' ? 'bg-orange-100 text-orange-700' :
                      version.status === 'Sent for Signature' ? 'bg-purple-100 text-purple-700' :
                      version.status === 'Signed by Client' ? 'bg-teal-100 text-teal-700' :
                      version.status === 'Signed by BairesDev' ? 'bg-cyan-100 text-cyan-700' :
                      version.status === 'Completed' ? 'bg-green-100 text-green-700' :
                      'bg-gray-100 text-gray-700'
                    )}>
                      {version.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {formatDate(version.created_at)}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {version.created_by}
                    </span>
                  </div>
                  
                  <ul className="text-sm text-gray-600 space-y-1">
                    {version.changes.map((change, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-gray-400">•</span>
                        {change}
                      </li>
                    ))}
                  </ul>
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedVersions.includes(version.id)}
                    onChange={() => {}}
                    className="h-4 w-4 text-primary-600 rounded border-gray-300"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Document Versions */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <FileText className="h-5 w-5 text-gray-400" />
            Document Files
          </h2>
        </div>
        
        <div className="p-6">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <FileText className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{sow.sow_number}.pdf</p>
                <p className="text-sm text-gray-500">Original uploaded document</p>
              </div>
            </div>
            <a
              href={sow.pdf_url?.startsWith('http') ? sow.pdf_url : `http://localhost:3001${sow.pdf_url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-primary-600 hover:text-primary-700 border border-primary-200 rounded-lg hover:bg-primary-50"
            >
              <Eye className="h-4 w-4" />
              View PDF
            </a>
          </div>
          
          <p className="mt-4 text-sm text-gray-500 text-center">
            Version tracking keeps a complete history of all status changes and document updates.
          </p>
        </div>
      </div>
    </div>
  );
}
