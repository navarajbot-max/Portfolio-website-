import {
  Inbox,
  Mail,
  MessageSquareText,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  deleteAssistantInteraction,
  deleteInquiry,
  fetchAssistantInteractions,
  fetchInquiries,
  updateInquiry,
  type AssistantInteractionRecord,
  type InquiryRecord,
  type InquiryStatus,
} from '../../lib/cmsService';
import { AdminCard, FieldLabel, INPUT_CLS, SaveButton, StatusBanner, TEXTAREA_CLS } from './AdminShared';

const STATUS_STYLES: Record<InquiryStatus, string> = {
  new: 'bg-gold-soft text-gold-btn border-gold/40',
  in_review: 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
  replied: 'bg-emerald-deep/10 text-emerald-deep border-emerald-deep/20',
  archived: 'bg-slate-band text-text-secondary border-border-subtle',
};

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  replied: 'Replied',
  archived: 'Archived',
};

function formatDate(ts?: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  try {
    return ts.toDate().toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function AdminInteractionsTab({
  onCountChange,
}: {
  onCountChange?: (total: number, unread: number) => void;
}) {
  const [subTab, setSubTab] = useState<'inquiries' | 'assistant'>('inquiries');
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [assistantLogs, setAssistantLogs] = useState<AssistantInteractionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'all'>('all');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [statusDraft, setStatusDraft] = useState<Record<string, InquiryStatus>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; msg: string } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [inqList, logList] = await Promise.all([
        fetchInquiries(),
        fetchAssistantInteractions(),
      ]);
      setInquiries(inqList);
      setAssistantLogs(logList);
      setNotesDraft(Object.fromEntries(inqList.map((i) => [i.id, i.adminNotes])));
      setStatusDraft(Object.fromEntries(inqList.map((i) => [i.id, i.status])));
      const unreadCount = inqList.filter((i) => i.status === 'new').length;
      onCountChange?.(inqList.length, unreadCount);
    } catch {
      setFeedback({
        kind: 'error',
        msg: 'Unable to load visitor messages. Please check your connection and try again.',
      });
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSaveInquiry = async (inquiry: InquiryRecord) => {
    const nextStatus = statusDraft[inquiry.id] || inquiry.status;
    const nextNotes = notesDraft[inquiry.id] ?? inquiry.adminNotes;
    setSavingId(inquiry.id);
    setFeedback(null);
    try {
      await updateInquiry(inquiry.id, { status: nextStatus, adminNotes: nextNotes });
      setInquiries((prev) => {
        const updated = prev.map((item) =>
          item.id === inquiry.id
            ? { ...item, status: nextStatus, adminNotes: nextNotes }
            : item,
        );
        onCountChange?.(
          updated.length,
          updated.filter((i) => i.status === 'new').length,
        );
        return updated;
      });
      setFeedback({ kind: 'success', msg: `Saved updates for ${inquiry.name}.` });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not update inquiry.' });
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteInquiry = async (inquiry: InquiryRecord) => {
    setFeedback(null);
    try {
      await deleteInquiry(inquiry.id);
      setInquiries((prev) => {
        const updated = prev.filter((item) => item.id !== inquiry.id);
        onCountChange?.(
          updated.length,
          updated.filter((i) => i.status === 'new').length,
        );
        return updated;
      });
      setFeedback({ kind: 'success', msg: 'Inquiry deleted.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not delete inquiry.' });
    }
  };

  const handleDeleteLog = async (id: string) => {
    try {
      await deleteAssistantInteraction(id);
      setAssistantLogs((prev) => prev.filter((log) => log.id !== id));
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not remove interaction log.' });
    }
  };

  const filteredInquiries = inquiries.filter((item) => {
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.projectType.toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {feedback && <StatusBanner kind={feedback.kind} message={feedback.msg} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border-subtle bg-surface p-1">
          <button
            type="button"
            onClick={() => setSubTab('inquiries')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'inquiries'
                ? 'bg-emerald-deep text-white'
                : 'text-text-secondary hover:text-espresso'
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            Contact Inquiries ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('assistant')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'assistant'
                ? 'bg-emerald-deep text-white'
                : 'text-text-secondary hover:text-espresso'
            }`}
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            Assistant Questions ({assistantLogs.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-semibold text-espresso transition-colors hover:border-gold cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {subTab === 'inquiries' ? (
        <AdminCard
          title="Visitor Contact Inquiries"
          description="Only authorized administrators can read these private messages. Update status and add private follow-up notes."
        >
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, or keyword..."
                className={`${INPUT_CLS} pl-9`}
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['all', 'new', 'in_review', 'replied', 'archived'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'border-emerald-deep bg-emerald-deep text-white'
                      : 'border-border-subtle bg-slate-band text-text-secondary hover:text-espresso'
                  }`}
                >
                  {status === 'all' ? 'All' : STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="py-10 text-center text-sm text-text-muted">Loading inquiries...</p>
          ) : filteredInquiries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-subtle bg-slate-band/40 py-12 text-center">
              <Inbox className="mx-auto h-8 w-8 text-text-muted/60" />
              <p className="mt-2 text-sm font-semibold text-espresso">No inquiries found</p>
              <p className="mt-1 text-xs text-text-muted">
                Messages submitted through your portfolio contact form will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredInquiries.map((inq) => (
                <article
                  key={inq.id}
                  className="rounded-xl border border-border-subtle bg-slate-band/35 p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-espresso">{inq.name}</h4>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_STYLES[inq.status]}`}
                        >
                          {STATUS_LABELS[inq.status]}
                        </span>
                        <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-text-secondary border border-border-subtle">
                          {inq.projectType}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-text-muted">
                        {inq.email} · {formatDate(inq.createdAt)} · Lang: {inq.language.toUpperCase()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={`mailto:${encodeURIComponent(inq.email)}?subject=${encodeURIComponent(`Re: ${inq.projectType}`)}`}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-gold/40 bg-surface px-3 py-1.5 text-xs font-semibold text-gold-btn transition-colors hover:bg-gold-soft"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Reply by Email
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleDeleteInquiry(inq)}
                        aria-label={`Delete inquiry from ${inq.name}`}
                        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-border-subtle bg-surface text-text-muted transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 rounded-lg border border-border-subtle bg-surface p-3.5 text-sm leading-relaxed text-espresso whitespace-pre-wrap">
                    {inq.message}
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
                    <div className="md:col-span-3">
                      <FieldLabel htmlFor={`status-${inq.id}`} label="Status" />
                      <select
                        id={`status-${inq.id}`}
                        value={statusDraft[inq.id] || inq.status}
                        onChange={(e) =>
                          setStatusDraft((prev) => ({
                            ...prev,
                            [inq.id]: e.target.value as InquiryStatus,
                          }))
                        }
                        className={INPUT_CLS}
                      >
                        <option value="new">New</option>
                        <option value="in_review">In Review</option>
                        <option value="replied">Replied</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>

                    <div className="md:col-span-7">
                      <FieldLabel htmlFor={`notes-${inq.id}`} label="Private Admin Notes" />
                      <textarea
                        id={`notes-${inq.id}`}
                        rows={1}
                        value={notesDraft[inq.id] ?? inq.adminNotes}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({
                            ...prev,
                            [inq.id]: e.target.value,
                          }))
                        }
                        placeholder="Add follow-up notes (only visible to admins)..."
                        className={TEXTAREA_CLS}
                      />
                    </div>

                    <div className="md:col-span-2 flex md:justify-end">
                      <SaveButton
                        saving={savingId === inq.id}
                        label="Save"
                        onClick={() => void handleSaveInquiry(inq)}
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </AdminCard>
      ) : (
        <AdminCard
          title="AI Assistant Questions"
          description="Anonymous questions visitors asked your bottom-right assistant widget (no names or emails stored)."
        >
          {loading ? (
            <p className="py-10 text-center text-sm text-text-muted">Loading logs...</p>
          ) : assistantLogs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-subtle bg-slate-band/40 py-12 text-center">
              <MessageSquareText className="mx-auto h-8 w-8 text-text-muted/60" />
              <p className="mt-2 text-sm font-semibold text-espresso">No assistant activity yet</p>
              <p className="mt-1 text-xs text-text-muted">
                Questions asked through the floating AI Assistant will appear here so you can improve your site copy.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface">
              {assistantLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-espresso">{log.question}</p>
                    <p className="mt-0.5 text-xs text-text-muted">
                      Topic: <span className="font-medium text-emerald-deep">{log.matchedTopic}</span> ·{' '}
                      {log.language.toUpperCase()} · {formatDate(log.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteLog(log.id)}
                    aria-label="Remove interaction entry"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle text-text-muted transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      )}
    </div>
  );
}
