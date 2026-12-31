import { useCallback, useEffect, useState } from 'react';
import { Loader2, Play, RotateCcw } from 'lucide-react';
import { seoApi } from '../../../services/seoApi';
import { useAppContext } from '../../../context/AppContext';
import type {
  IndexingHistoryRecord,
  IndexingJobRecord,
  WebsiteChangeLogRecord,
} from '../../../types/seo';

interface AutomationQueueTabProps {
  backendEnabled: boolean;
  onMutated: () => void;
}

export function AutomationQueueTab({ backendEnabled, onMutated }: AutomationQueueTabProps) {
  const { showToast } = useAppContext();
  const [subView, setSubView] = useState<'jobs' | 'history' | 'changes'>('jobs');
  const [jobs, setJobs] = useState<IndexingJobRecord[]>([]);
  const [history, setHistory] = useState<IndexingHistoryRecord[]>([]);
  const [changes, setChanges] = useState<WebsiteChangeLogRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    if (!backendEnabled) return;
    setLoading(true);
    try {
      const [jobsRes, histRes, chgRes] = await Promise.all([
        seoApi.listJobs(),
        seoApi.listHistory(),
        seoApi.listChanges(),
      ]);
      setJobs(jobsRes.data ?? []);
      setHistory(histRes.data ?? []);
      setChanges(chgRes.data ?? []);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Unable to load queue records',
        description: err instanceof Error ? err.message : 'Check backend status.',
      });
    } finally {
      setLoading(false);
    }
  }, [backendEnabled, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleProcessNow = async () => {
    setBusy(true);
    try {
      const res = await seoApi.processJobsNow();
      showToast({ type: 'success', title: 'Queue Processed', description: res.message });
      await loadData();
      onMutated();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Processing Failed',
        description: err instanceof Error ? err.message : 'Error running worker cycle.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRetryFailed = async () => {
    setBusy(true);
    try {
      const res = await seoApi.retryFailedJobs();
      showToast({ type: 'info', title: 'Retry Queued', description: res.message });
      await loadData();
      onMutated();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Retry Failed',
        description: err instanceof Error ? err.message : 'Could not re-queue failed jobs.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRetrySingle = async (id: string) => {
    setBusy(true);
    try {
      await seoApi.retryJob(id);
      showToast({ type: 'info', title: 'Job Re-queued' });
      await loadData();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Retry Failed',
        description: err instanceof Error ? err.message : 'Unable to retry job.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {([
            { id: 'jobs', label: `Job Queue (${jobs.length})` },
            { id: 'history', label: `Indexing History (${history.length})` },
            { id: 'changes', label: `Change Events (${changes.length})` },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubView(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                subView === item.id
                  ? 'bg-[#701F27] text-white'
                  : 'bg-white border border-[#E5DDD0] text-[#35251D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={!backendEnabled || busy}
            onClick={() => void handleProcessNow()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Run Pending Jobs
          </button>
          <button
            type="button"
            disabled={!backendEnabled || busy}
            onClick={() => void handleRetryFailed()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5DDD0] bg-white hover:bg-[#FAF7F2] disabled:opacity-50 text-xs font-semibold text-[#35251D] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retry Failed
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#665045]">
            <Loader2 className="w-4 h-4 animate-spin text-[#E87516]" /> Loading automation logs...
          </div>
        ) : subView === 'jobs' ? (
          jobs.length === 0 ? (
            <p className="p-6 text-xs text-[#665045]">No background jobs queued yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[720px]">
                <thead className="bg-[#FAF7F2] text-[#665045] uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Job Type</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Attempts</th>
                    <th className="px-4 py-3">Trigger</th>
                    <th className="px-4 py-3">Result / Error</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE6D8]">
                  {jobs.map((job) => (
                    <tr key={job.id}>
                      <td className="px-4 py-3 font-mono font-semibold text-[#35251D]">{job.jobType}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            job.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : job.status === 'FAILED'
                                ? 'bg-rose-100 text-rose-800'
                                : job.status === 'PROCESSING'
                                  ? 'bg-sky-100 text-sky-800'
                                  : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {job.attempts} / {job.maxAttempts}
                      </td>
                      <td className="px-4 py-3 text-[#665045]">{job.initiatedBy}</td>
                      <td className="px-4 py-3 text-[#665045] max-w-xs truncate">
                        {job.lastError || job.resultSummary || '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {job.status === 'FAILED' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleRetrySingle(job.id)}
                            className="text-[#701F27] hover:underline font-semibold cursor-pointer"
                          >
                            Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : subView === 'history' ? (
          history.length === 0 ? (
            <p className="p-6 text-xs text-[#665045]">No indexing activity recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[780px]">
                <thead className="bg-[#FAF7F2] text-[#665045] uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Action / Path</th>
                    <th className="px-4 py-3">Provider</th>
                    <th className="px-4 py-3">Internal</th>
                    <th className="px-4 py-3">External</th>
                    <th className="px-4 py-3">Response / Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE6D8]">
                  {history.map((h) => (
                    <tr key={h.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#35251D]">{h.actionType}</p>
                        <p className="font-mono text-[11px] text-[#701F27]">{h.path || h.affectedUrl}</p>
                      </td>
                      <td className="px-4 py-3 text-[#665045]">{h.provider.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3 font-semibold text-[#35251D]">{h.internalStatus}</td>
                      <td className="px-4 py-3 text-[#665045]">
                        {h.externalStatus}
                        {h.httpStatus ? ` (HTTP ${h.httpStatus})` : ''}
                      </td>
                      <td className="px-4 py-3 text-[#665045] max-w-sm truncate">
                        {h.errorMessage || h.providerResponse || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : changes.length === 0 ? (
          <p className="p-6 text-xs text-[#665045]">No content change events captured yet.</p>
        ) : (
          <div className="divide-y divide-[#EFE6D8]">
            {changes.map((c) => (
              <div key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-[#701F27] mr-2">{c.entityType}</span>
                  <span className="font-semibold text-[#35251D] mr-2">{c.eventType}</span>
                  <span className="text-[#665045]">{c.summary}</span>
                </div>
                <span className="font-mono text-[11px] text-[#665045]">
                  {c.affectedPath} · {c.autoSyncQueued ? 'Auto-sync queued' : 'Logged only'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
