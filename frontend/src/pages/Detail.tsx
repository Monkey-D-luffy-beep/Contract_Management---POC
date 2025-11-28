import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Trash2, FileText, Clock, DollarSign, Calendar, Users, PenTool, Send, CheckCircle, XCircle, Plus, Mail, History } from 'lucide-react';
import { getSOW, getSOWHistory, deleteSOW, getSignatories, addSignatory, updateSignatoryStatus, updateSOWStatus, getFileUrl } from '../lib/api';
import { StatusBadge } from '../components/StatusBadge';
import { RenewalAlert } from '../components/RenewalAlert';
import { PageLoader } from '../components/LoadingSpinner';
import { SignaturePad } from '../components/SignaturePad';
import { formatDate, formatCurrency, cn } from '../lib/utils';
import type { SOW, StatusHistory, Signatory, SOWStatus } from '../types';

export function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [sow, setSOW] = useState<SOW | null>(null);
  const [history, setHistory] = useState<StatusHistory[]>([]);
  const [signatories, setSignatories] = useState<Signatory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAddSignatory, setShowAddSignatory] = useState(false);
  const [newSignatory, setNewSignatory] = useState<{ party: 'Client' | 'BairesDev'; name: string; title: string; email: string }>({ party: 'Client', name: '', title: '', email: '' });
  const [actionLoading, setActionLoading] = useState(false);
  const [signingSignatory, setSigningSignatory] = useState<Signatory | null>(null);
  const [viewingSignature, setViewingSignature] = useState<Signatory | null>(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [sowData, historyData, signatoriesData] = await Promise.all([
        getSOW(id),
        getSOWHistory(id),
        getSignatories(id),
      ]);
      setSOW(sowData);
      setHistory(historyData);
      setSignatories(signatoriesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load contract');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteSOW(id);
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  const handleAddSignatory = async () => {
    if (!id || !newSignatory.name) return;
    try {
      setActionLoading(true);
      const signatory = await addSignatory(id, newSignatory);
      setSignatories([...signatories, signatory]);
      setShowAddSignatory(false);
      setNewSignatory({ party: 'Client', name: '', title: '', email: '' });
    } catch (err) {
      console.error('Failed to add signatory:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSign = async (signatoryId: string, status: 'Signed' | 'Declined', signatureData?: string) => {
    if (!id) return;
    try {
      setActionLoading(true);
      const updated = await updateSignatoryStatus(id, signatoryId, status, signatureData);
      setSignatories(signatories.map(s => s.id === signatoryId ? updated : s));
      
      // Refresh SOW to get updated status
      const sowData = await getSOW(id);
      setSOW(sowData);
      const historyData = await getSOWHistory(id);
      setHistory(historyData);
    } catch (err) {
      console.error('Failed to update signature:', err);
    } finally {
      setActionLoading(false);
      setSigningSignatory(null);
    }
  };

  const handleOpenSignaturePad = (signatory: Signatory) => {
    setSigningSignatory(signatory);
  };

  const handleSaveSignature = (signatureData: string) => {
    if (signingSignatory) {
      handleSign(signingSignatory.id, 'Signed', signatureData);
    }
  };

  const handleSendForSignature = async () => {
    if (!id || signatories.length === 0) return;
    try {
      setActionLoading(true);
      await updateSOWStatus(id, 'Sent for Signature');
      const sowData = await getSOW(id);
      setSOW(sowData);
      const historyData = await getSOWHistory(id);
      setHistory(historyData);
    } catch (err) {
      console.error('Failed to send for signature:', err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <PageLoader />;
  if (error || !sow) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Contract Not Found</h2>
        <p className="text-gray-600 mb-4">{error || 'The requested contract could not be found.'}</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const clientSignatories = signatories.filter(s => s.party === 'Client');
  const bairesSignatories = signatories.filter(s => s.party === 'BairesDev');
  const allClientSigned = clientSignatories.length > 0 && clientSignatories.every(s => s.status === 'Signed');
  const allBairesSigned = bairesSignatories.length > 0 && bairesSignatories.every(s => s.status === 'Signed');
  const canSendForSignature = sow.status === 'Approved' && signatories.length > 0;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-2 hover:bg-gray-100 rounded-lg">
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{sow.sow_number}</h1>
              <StatusBadge status={sow.status} />
              <RenewalAlert endDate={sow.effective_end_date} />
            </div>
            <p className="text-gray-600">{sow.client_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {canSendForSignature && (
            <button
              onClick={handleSendForSignature}
              disabled={actionLoading}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Send for Signature
            </button>
          )}
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Key Information */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contract Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Effective Start Date</p>
                  <p className="font-medium text-gray-900">{formatDate(sow.effective_start_date)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Effective End Date</p>
                  <p className="font-medium text-gray-900">{formatDate(sow.effective_end_date)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Minimum Engagement</p>
                  <p className="font-medium text-gray-900">{sow.minimum_engagement_months || '-'} months</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Version</p>
                  <p className="font-medium text-gray-900">v{sow.version}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Signature Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <PenTool className="h-5 w-5 text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900">Signatures</h2>
              </div>
              <button
                onClick={() => setShowAddSignatory(true)}
                className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
              >
                <Plus className="h-4 w-4" />
                Add Signatory
              </button>
            </div>

            {signatories.length === 0 ? (
              <p className="text-sm text-gray-500">No signatories added yet. Add signatories to begin the signature process.</p>
            ) : (
              <div className="space-y-4">
                {/* Client Signatories */}
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Client Signatories
                    {allClientSigned && <CheckCircle className="h-4 w-4 text-green-500" />}
                  </h3>
                  {clientSignatories.length === 0 ? (
                    <p className="text-sm text-gray-400 ml-6">No client signatories</p>
                  ) : (
                    <div className="space-y-2 ml-6">
                      {clientSignatories.map(sig => (
                        <SignatoryRow 
                          key={sig.id} 
                          signatory={sig} 
                          onSign={handleOpenSignaturePad}
                          onDecline={(id) => handleSign(id, 'Declined')}
                          onViewSignature={setViewingSignature}
                          disabled={actionLoading || sow.status !== 'Sent for Signature'} 
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* BairesDev Signatories */}
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    BairesDev Signatories
                    {allBairesSigned && <CheckCircle className="h-4 w-4 text-green-500" />}
                  </h3>
                  {bairesSignatories.length === 0 ? (
                    <p className="text-sm text-gray-400 ml-6">No BairesDev signatories</p>
                  ) : (
                    <div className="space-y-2 ml-6">
                      {bairesSignatories.map(sig => (
                        <SignatoryRow 
                          key={sig.id} 
                          signatory={sig} 
                          onSign={handleOpenSignaturePad}
                          onDecline={(id) => handleSign(id, 'Declined')}
                          onViewSignature={setViewingSignature}
                          disabled={actionLoading || sow.status !== 'Sent for Signature' || !allClientSigned} 
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Hourly Rates */}
          {sow.hourly_rates && sow.hourly_rates.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="h-5 w-5 text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900">Hourly Rates</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {sow.hourly_rates.map((rate, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm text-gray-600">{rate.profile}</p>
                    <p className="text-lg font-semibold text-gray-900">{formatCurrency(rate.rate)}/hr</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scope */}
          {sow.scope && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Scope of Work</h2>
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                {sow.scope}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Progress */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Status Progress</h2>
            <StatusTimeline currentStatus={sow.status} />
          </div>

          {/* Status History */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity History</h2>
            {history.length === 0 ? (
              <p className="text-sm text-gray-500">No activity yet</p>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary-600 rounded-full mt-2" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {item.old_status ? `${item.old_status} → ${item.new_status}` : `Set to ${item.new_status}`}
                      </p>
                      <p className="text-xs text-gray-500">{formatDate(item.changed_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PDF Link */}
          {sow.pdf_url && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Document</h2>
              <div className="space-y-3">
                <a
                  href={getFileUrl(sow.pdf_url) || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700"
                >
                  <FileText className="h-4 w-4" />
                  View Original PDF
                </a>
                <div>
                  <Link
                    to={`/sow/${id}/history`}
                    className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
                  >
                    <History className="h-4 w-4" />
                    View Version History
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Signatory Modal */}
      {showAddSignatory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Signatory</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Party</label>
                <select
                  value={newSignatory.party}
                  onChange={(e) => setNewSignatory({ ...newSignatory, party: e.target.value as 'Client' | 'BairesDev' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="Client">Client</option>
                  <option value="BairesDev">BairesDev</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={newSignatory.name}
                  onChange={(e) => setNewSignatory({ ...newSignatory, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={newSignatory.title}
                  onChange={(e) => setNewSignatory({ ...newSignatory, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="CEO"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={newSignatory.email}
                  onChange={(e) => setNewSignatory({ ...newSignatory, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="john@company.com"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddSignatory(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddSignatory}
                disabled={!newSignatory.name || actionLoading}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                Add Signatory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Contract?</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete <strong>{sow.sow_number}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Signature Pad Modal */}
      {signingSignatory && (
        <SignaturePad
          signatoryName={signingSignatory.name}
          onSave={handleSaveSignature}
          onCancel={() => setSigningSignatory(null)}
        />
      )}

      {/* View Signature Modal */}
      {viewingSignature && viewingSignature.signature_data && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Signature</h3>
              <button
                onClick={() => setViewingSignature(null)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <XCircle className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <img 
                src={viewingSignature.signature_data} 
                alt={`Signature of ${viewingSignature.name}`}
                className="w-full h-auto"
              />
            </div>
            <div className="mt-4 text-center">
              <p className="font-medium text-gray-900">{viewingSignature.name}</p>
              <p className="text-sm text-gray-500">{viewingSignature.title}</p>
              <p className="text-xs text-gray-400 mt-1">
                Signed on {viewingSignature.signed_at ? formatDate(viewingSignature.signed_at) : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Signatory Row Component
function SignatoryRow({ 
  signatory, 
  onSign, 
  onDecline,
  onViewSignature,
  disabled 
}: { 
  signatory: Signatory; 
  onSign: (signatory: Signatory) => void; 
  onDecline: (id: string) => void;
  onViewSignature: (signatory: Signatory) => void;
  disabled: boolean 
}) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-4">
        <div>
          <p className="font-medium text-gray-900">{signatory.name}</p>
          <p className="text-sm text-gray-500">{signatory.title || 'No title'}</p>
          {signatory.email && (
            <p className="text-xs text-gray-400 flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {signatory.email}
            </p>
          )}
        </div>
        {/* Show mini signature preview if signed */}
        {signatory.status === 'Signed' && signatory.signature_data && (
          <button
            onClick={() => onViewSignature(signatory)}
            className="border border-gray-200 rounded-lg p-1 bg-white hover:bg-gray-50 transition-colors"
            title="View signature"
          >
            <img 
              src={signatory.signature_data} 
              alt="Signature" 
              className="h-8 w-auto max-w-[100px] object-contain"
            />
          </button>
        )}
      </div>
      <div className="flex items-center gap-2">
        {signatory.status === 'Pending' ? (
          <>
            <button
              onClick={() => onSign(signatory)}
              disabled={disabled}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PenTool className="h-4 w-4" />
              Sign
            </button>
            <button
              onClick={() => onDecline(signatory.id)}
              disabled={disabled}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <XCircle className="h-4 w-4" />
              Decline
            </button>
          </>
        ) : signatory.status === 'Signed' ? (
          <span className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded-lg">
            <CheckCircle className="h-4 w-4" />
            Signed {signatory.signed_at && `on ${formatDate(signatory.signed_at)}`}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded-lg">
            <XCircle className="h-4 w-4" />
            Declined
          </span>
        )}
      </div>
    </div>
  );
}

// Status Timeline Component
function StatusTimeline({ currentStatus }: { currentStatus: SOWStatus }) {
  const statuses: SOWStatus[] = [
    'Started',
    'Reviewed',
    'Approved',
    'Sent for Signature',
    'Signed by Client',
    'Signed by BairesDev',
    'Completed'
  ];

  const currentIndex = statuses.indexOf(currentStatus);

  return (
    <div className="space-y-2">
      {statuses.map((status, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        
        return (
          <div key={status} className="flex items-center gap-3">
            <div className={cn(
              'w-3 h-3 rounded-full border-2',
              isCompleted ? 'bg-green-500 border-green-500' :
              isCurrent ? 'bg-primary-500 border-primary-500' :
              'bg-white border-gray-300'
            )} />
            <span className={cn(
              'text-sm',
              isCompleted ? 'text-green-700' :
              isCurrent ? 'text-primary-700 font-medium' :
              'text-gray-400'
            )}>
              {status}
            </span>
          </div>
        );
      })}
    </div>
  );
}
