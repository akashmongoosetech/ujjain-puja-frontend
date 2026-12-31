import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { RefreshCw, Search, Trash2, X } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { ConfirmModal } from '../../components/dashboard/ConfirmModal';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { chatApi } from '../../services/chatApi';
import type { CustomerQueryRecord, CustomerQueryStatus } from '../../types/chat';

const STATUS_OPTIONS: Array<'ALL' | CustomerQueryStatus> = [
  'ALL',
  'PENDING',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
];

const STATUS_LABEL: Record<CustomerQueryStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
};

const STATUS_STYLE: Record<CustomerQueryStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-900 border-amber-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-900 border-blue-200',
  RESOLVED: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  CLOSED: 'bg-stone-100 text-stone-700 border-stone-200',
};

export function AdminChatQueriesPage() {
  const { customerQueries, updateCustomerQuery, deleteCustomerQuery } = useDataStore();
  const { showToast } = useAppContext();

  const [backendOnline, setBackendOnline] = useState(false);
  const backendEnabled = backendOnline;

  useEffect(() => {
    if (!chatApi.isEnabled()) return;
    let active = true;
    chatApi.probeAvailability().then(({ online }) => {
      if (active) setBackendOnline(online);
    });
    return () => {
      active = false;
    };
  }, []);

  const [remoteQueries, setRemoteQueries] = useState<CustomerQueryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | CustomerQueryStatus>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<CustomerQueryRecord | null>(null);
  const [editStatus, setEditStatus] = useState<CustomerQueryStatus>('PENDING');
  const [editRemarks, setEditRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CustomerQueryRecord | null>(null);

  const loadRemote = () => {
    if (!backendEnabled) return;
    setLoading(true);
    chatApi
      .listQueriesAdmin({ status: statusFilter, search })
      .then((res) => setRemoteQueries(res.data || []))
      .catch((err) =>
        showToast({
          type: 'error',
          title: 'Failed to Load Queries',
          description: err instanceof Error ? err.message : 'Unable to reach backend API.',
        })
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (backendEnabled) loadRemote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backendEnabled, statusFilter]);

  const sourceList = backendEnabled ? remoteQueries : customerQueries;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sourceList.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.referenceId.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.mobile.toLowerCase().includes(q) ||
        item.query.toLowerCase().includes(q)
      );
    });
  }, [sourceList, statusFilter, search]);

  const openDetail = (item: CustomerQueryRecord) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditRemarks(item.internalRemarks || '');
  };

  const handleSaveDetail = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      if (backendEnabled) {
        const res = await chatApi.updateQueryAdmin(selected.id, {
          status: editStatus,
          internalRemarks: editRemarks.trim(),
        });
        setRemoteQueries((prev) => prev.map((q) => (q.id === selected.id ? res.data : q)));
        setSelected(res.data);
      } else {
        updateCustomerQuery(selected.id, {
          status: editStatus,
          internalRemarks: editRemarks.trim(),
        });
        setSelected({ ...selected, status: editStatus, internalRemarks: editRemarks.trim() });
      }
      showToast({
        type: 'success',
        title: 'Query Updated',
        description: `${selected.referenceId} marked as ${STATUS_LABEL[editStatus]}.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: err instanceof Error ? err.message : 'Unable to save query update.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (backendEnabled) {
        await chatApi.deleteQueryAdmin(deleteTarget.id);
        setRemoteQueries((prev) => prev.filter((q) => q.id !== deleteTarget.id));
      } else {
        deleteCustomerQuery(deleteTarget.id);
      }
      if (selected?.id === deleteTarget.id) setSelected(null);
      showToast({
        type: 'info',
        title: 'Query Deleted',
        description: `${deleteTarget.referenceId} has been removed.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Could not delete query.',
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <>
      <Seo
        title="Customer Queries | Admin | Ujjain Puja"
        description="Manage customer questions submitted through the Poojan Assistant fallback form."
        path="/admin/chat-queries"
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
              Customer Queries
            </h1>
            <p className="text-sm text-[#665045] mt-1">
              Review questions submitted via the Poojan Assistant fallback form, update status, and record internal remarks.
            </p>
          </div>
          {backendEnabled && (
            <button
              type="button"
              onClick={loadRemote}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#35251D] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </button>
          )}
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F8F5F0] rounded-xl">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setStatusFilter(opt)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === opt
                    ? 'bg-[#701F27] text-white'
                    : 'text-[#665045] hover:text-[#35251D]'
                }`}
              >
                {opt === 'ALL' ? 'All Queries' : STATUS_LABEL[opt]}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#665045] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref ID, name, email, or query..."
              className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm text-[#35251D]"
            />
          </div>
        </div>

        {/* Queries Table */}
        <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <p className="font-display text-lg font-semibold text-[#35251D]">No queries found</p>
              <p className="text-sm text-[#665045]">
                Submitted chatbot fallback questions will appear here for follow-up.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF7F2] border-b border-[#E5DDD0] text-xs font-semibold text-[#665045]">
                  <tr>
                    <th className="px-4 py-3 whitespace-nowrap">Reference ID</th>
                    <th className="px-4 py-3 whitespace-nowrap">Customer</th>
                    <th className="px-4 py-3">Original Query</th>
                    <th className="px-4 py-3 whitespace-nowrap">Submitted</th>
                    <th className="px-4 py-3 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DDD0]/70">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAF7F2]/60 align-top">
                      <td className="px-4 py-3 font-medium text-[#701F27] whitespace-nowrap tabular-nums">
                        {item.referenceId}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-medium text-[#35251D]">{item.fullName}</p>
                        <p className="text-xs text-[#665045]">{item.email}</p>
                        <p className="text-xs text-[#665045] tabular-nums">{item.mobile}</p>
                      </td>
                      <td className="px-4 py-3 max-w-md">
                        <p className="text-[#35251D] line-clamp-2 break-words">{item.query}</p>
                        {item.internalRemarks && (
                          <p className="text-xs text-[#665045] mt-1 line-clamp-1">
                            Note: {item.internalRemarks}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#665045] whitespace-nowrap tabular-nums">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-md border ${STATUS_STYLE[item.status]}`}
                        >
                          {STATUS_LABEL[item.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => openDetail(item)}
                          className="text-xs font-semibold text-[#701F27] hover:text-[#E87516] cursor-pointer"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete query ${item.referenceId}`}
                          className="inline-flex items-center p-1.5 rounded-lg text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Manage Query Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Manage query ${selected.referenceId}`}
        >
          <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="px-5 py-4 border-b border-[#E5DDD0] flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#35251D]">
                  {selected.referenceId}
                </h2>
                <p className="text-xs text-[#665045]">
                  Submitted {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#665045] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveDetail} className="p-5 space-y-4">
              <div className="text-sm space-y-1 bg-[#FAF7F2] border border-[#E5DDD0] rounded-xl p-3.5">
                <p className="font-semibold text-[#35251D]">{selected.fullName}</p>
                <p className="text-xs text-[#665045]">
                  {selected.email} · <span className="tabular-nums">{selected.mobile}</span>
                </p>
                <p className="text-sm text-[#35251D] pt-2 whitespace-pre-wrap">{selected.query}</p>
                {selected.additionalDetails && (
                  <p className="text-xs text-[#665045] pt-1">
                    Additional details: {selected.additionalDetails}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="qry-status" className="block text-xs font-medium text-[#35251D] mb-1">
                  Status
                </label>
                <select
                  id="qry-status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as CustomerQueryStatus)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm"
                >
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>

              <div>
                <label htmlFor="qry-remarks" className="block text-xs font-medium text-[#35251D] mb-1">
                  Internal Remarks (Admin only)
                </label>
                <textarea
                  id="qry-remarks"
                  rows={3}
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  placeholder="Record call notes, follow-up date, or resolution summary..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] text-sm resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-lg border border-[#E5DDD0] text-xs font-semibold text-[#35251D] hover:bg-[#FAF7F2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#701F27] hover:bg-[#54151B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Customer Query?"
        description={`This will permanently remove query ${deleteTarget?.referenceId ?? ''}.`}
        confirmLabel="Yes, Delete"
        danger
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  );
}
