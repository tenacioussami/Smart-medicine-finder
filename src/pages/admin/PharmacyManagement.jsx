import { useState } from 'react';
import {
  MapPin, Search, CheckCircle, XCircle, Clock,
  AlertTriangle, Eye, FileText, Star, MessageSquare,
  Calendar, Phone, Mail, Store,
} from 'lucide-react';
import { usePharmacyRequests } from '../../context/PharmacyRequestsContext';

const STATUS_CONFIG = {
  Verified:  { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle,  iconColor: 'text-emerald-600' },
  Pending:   { color: 'bg-yellow-50  text-yellow-700  border-yellow-200',  icon: Clock,         iconColor: 'text-yellow-600'  },
  Rejected:  { color: 'bg-red-50     text-red-700     border-red-200',     icon: XCircle,       iconColor: 'text-red-600'     },
  Suspended: { color: 'bg-gray-50    text-gray-700    border-gray-200',    icon: AlertTriangle, iconColor: 'text-gray-500'    },
};

const AdminPharmacyManagement = () => {
  const { requests, reviewRequest, pendingCount } = usePharmacyRequests();

  const [query, setQuery]         = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected]   = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [confirming, setConfirming] = useState(null); // { id, action }

  const filtered = requests
    .filter(r =>
      !query ||
      r.pharmacyName.toLowerCase().includes(query.toLowerCase()) ||
      r.ownerName.toLowerCase().includes(query.toLowerCase()) ||
      r.email.toLowerCase().includes(query.toLowerCase()) ||
      r.address.toLowerCase().includes(query.toLowerCase())
    )
    .filter(r => !statusFilter || r.verificationStatus === statusFilter);

  const counts = {
    All:       requests.length,
    Pending:   requests.filter(r => r.verificationStatus === 'Pending').length,
    Verified:  requests.filter(r => r.verificationStatus === 'Verified').length,
    Rejected:  requests.filter(r => r.verificationStatus === 'Rejected').length,
    Suspended: requests.filter(r => r.verificationStatus === 'Suspended').length,
  };

  const handleReview = (id, action) => {
    reviewRequest(id, action, reviewNote.trim());
    // keep selected panel open with updated data
    setSelected(prev => prev?.id === id
      ? { ...prev, verificationStatus: action, reviewNote: reviewNote.trim(), reviewedAt: new Date().toISOString().split('T')[0] }
      : prev
    );
    setConfirming(null);
    setReviewNote('');
  };

  const selectRequest = (r) => {
    setSelected(r);
    setReviewNote(r.reviewNote || '');
    setConfirming(null);
  };

  // Keep selected panel in sync when requests update
  const selectedFresh = selected ? requests.find(r => r.id === selected.id) || selected : null;

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pharmacy Requests</h1>
          <p className="text-gray-500 text-sm mt-1">Review and manage pharmacy registration applications</p>
        </div>
        {pendingCount > 0 && (
          <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm font-semibold px-4 py-2 rounded-xl">
            <Clock className="w-4 h-4" />
            {pendingCount} pending review
          </div>
        )}
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
        {Object.entries(counts).map(([label, count]) => {
          const active = label === 'All' ? !statusFilter : statusFilter === label;
          const cfg = STATUS_CONFIG[label];
          return (
            <button key={label}
              onClick={() => setStatusFilter(label === 'All' ? '' : label)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors border ${
                active
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}>
              {label}
              <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search by pharmacy name, owner, email or address…"
            className="input-field pl-10 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* ── Request list ──────────────────────────────────────────────────── */}
        <div className="lg:col-span-3 space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              <Store className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="font-semibold text-gray-600">No requests found</p>
              {statusFilter && <p className="text-sm mt-1">Try changing the status filter</p>}
            </div>
          )}

          {filtered.map(r => {
            const cfg = STATUS_CONFIG[r.verificationStatus] || STATUS_CONFIG.Pending;
            const Icon = cfg.icon;
            const isSelected = selectedFresh?.id === r.id;

            return (
              <div key={r.id}
                onClick={() => selectRequest(r)}
                className={`card cursor-pointer transition-all hover:shadow-md ${isSelected ? 'ring-2 ring-primary-400 shadow-md' : ''}`}>

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      r.verificationStatus === 'Pending' ? 'bg-yellow-50' : 'bg-primary-50'
                    }`}>
                      <Store className={`w-5 h-5 ${r.verificationStatus === 'Pending' ? 'text-yellow-600' : 'text-primary-600'}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-900 truncate">{r.pharmacyName}</p>
                      <p className="text-sm text-gray-600 mt-0.5">{r.ownerName}</p>
                      <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1 truncate">
                        <FileText className="w-3 h-3 shrink-0" /> {r.licenseNo}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${cfg.color}`}>
                      <Icon className={`w-3 h-3 ${cfg.iconColor}`} /> {r.verificationStatus}
                    </span>
                    <span className="text-xs text-gray-400">{r.submittedAt}</span>
                  </div>
                </div>

                {/* Quick actions for pending */}
                {r.verificationStatus === 'Pending' && (
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
                    <button
                      onClick={e => { e.stopPropagation(); selectRequest(r); setConfirming({ id: r.id, action: 'Verified' }); }}
                      className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); selectRequest(r); setConfirming({ id: r.id, action: 'Rejected' }); }}
                      className="flex-1 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold rounded-lg transition-colors border border-red-200 flex items-center justify-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                )}

                {r.verificationStatus === 'Verified' && (
                  <button
                    onClick={e => { e.stopPropagation(); selectRequest(r); setConfirming({ id: r.id, action: 'Suspended' }); }}
                    className="mt-3 pt-3 border-t border-gray-50 w-full py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 rounded-lg transition-colors flex items-center justify-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Suspend
                  </button>
                )}

                {r.verificationStatus === 'Suspended' && (
                  <button
                    onClick={e => { e.stopPropagation(); reviewRequest(r.id, 'Verified', ''); }}
                    className="mt-3 pt-3 border-t border-gray-50 w-full py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors">
                    Reinstate Pharmacy
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* ── Detail / review panel ─────────────────────────────────────────── */}
        <div className="lg:col-span-2">
          {selectedFresh ? (
            <div className="card sticky top-24 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-gray-900 text-base">{selectedFresh.pharmacyName}</h3>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border shrink-0 ${STATUS_CONFIG[selectedFresh.verificationStatus]?.color}`}>
                  {selectedFresh.verificationStatus}
                </span>
              </div>

              <div className="space-y-2.5 text-sm">
                {[
                  { icon: Store,    label: 'Pharmacy',   value: selectedFresh.pharmacyName },
                  { icon: Eye,      label: 'Owner',      value: selectedFresh.ownerName },
                  { icon: Mail,     label: 'Email',      value: selectedFresh.email },
                  { icon: Phone,    label: 'Phone',      value: selectedFresh.phone },
                  { icon: MapPin,   label: 'Address',    value: selectedFresh.address },
                  { icon: FileText, label: 'License',    value: selectedFresh.licenseNo },
                  { icon: Calendar, label: 'Submitted',  value: selectedFresh.submittedAt },
                  ...(selectedFresh.reviewedAt ? [{ icon: Calendar, label: 'Reviewed', value: selectedFresh.reviewedAt }] : []),
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-2.5">
                    <Icon className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-xs text-gray-400 block">{label}</span>
                      <span className="font-medium text-gray-900 break-words">{value}</span>
                    </div>
                  </div>
                ))}

                {selectedFresh.description && (
                  <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
                    {selectedFresh.description}
                  </div>
                )}

                {selectedFresh.reviewNote && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <p className="text-xs font-semibold text-amber-700 mb-1 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" /> Admin Note
                    </p>
                    <p className="text-xs text-amber-800">{selectedFresh.reviewNote}</p>
                  </div>
                )}
              </div>

              {/* Confirm action with note */}
              {confirming && confirming.id === selectedFresh.id && (
                <div className={`rounded-xl border p-4 space-y-3 ${
                  confirming.action === 'Verified'  ? 'bg-emerald-50 border-emerald-200' :
                  confirming.action === 'Rejected'  ? 'bg-red-50    border-red-200'     :
                  confirming.action === 'Suspended' ? 'bg-gray-50   border-gray-200'    : ''
                }`}>
                  <p className="text-sm font-semibold text-gray-800">
                    {confirming.action === 'Verified'  && '✓ Approve this pharmacy?'}
                    {confirming.action === 'Rejected'  && '✕ Reject this application?'}
                    {confirming.action === 'Suspended' && '⚠ Suspend this pharmacy?'}
                  </p>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Note for applicant <span className="text-gray-400">(optional)</span>
                    </label>
                    <textarea
                      value={reviewNote}
                      onChange={e => setReviewNote(e.target.value)}
                      rows={2}
                      placeholder="e.g. Documents verified / Missing license info…"
                      className="input-field text-sm resize-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReview(confirming.id, confirming.action)}
                      className={`flex-1 py-2 text-sm font-semibold rounded-xl text-white transition-colors ${
                        confirming.action === 'Verified'  ? 'bg-emerald-600 hover:bg-emerald-700' :
                        confirming.action === 'Rejected'  ? 'bg-red-600    hover:bg-red-700'     :
                        'bg-gray-600 hover:bg-gray-700'
                      }`}>
                      Confirm
                    </button>
                    <button
                      onClick={() => setConfirming(null)}
                      className="flex-1 py-2 text-sm font-medium border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Action buttons when no confirm dialog open */}
              {!confirming && (
                <div className="pt-2 border-t border-gray-100 space-y-2">
                  {selectedFresh.verificationStatus === 'Pending' && (
                    <>
                      <button onClick={() => setConfirming({ id: selectedFresh.id, action: 'Verified' })}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
                        <CheckCircle className="w-4 h-4" /> Approve Pharmacy
                      </button>
                      <button onClick={() => setConfirming({ id: selectedFresh.id, action: 'Rejected' })}
                        className="w-full py-2.5 border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
                        <XCircle className="w-4 h-4" /> Reject Application
                      </button>
                    </>
                  )}
                  {selectedFresh.verificationStatus === 'Verified' && (
                    <button onClick={() => setConfirming({ id: selectedFresh.id, action: 'Suspended' })}
                      className="w-full py-2.5 border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> Suspend Pharmacy
                    </button>
                  )}
                  {selectedFresh.verificationStatus === 'Suspended' && (
                    <button onClick={() => reviewRequest(selectedFresh.id, 'Verified', '')}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors">
                      Reinstate Pharmacy
                    </button>
                  )}
                  {selectedFresh.verificationStatus === 'Rejected' && (
                    <button onClick={() => setConfirming({ id: selectedFresh.id, action: 'Verified' })}
                      className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl transition-colors">
                      Re-approve Application
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="card text-center py-16 text-gray-400 sticky top-24">
              <Eye className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm font-medium">Select a request to review</p>
              <p className="text-xs mt-1">Click any pharmacy from the list</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPharmacyManagement;
