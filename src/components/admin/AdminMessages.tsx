import { useState } from 'react';
import { MailOpen, MailWarning, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { deleteMessage, setMessageReadStatus } from '../../services/portfolioService';
import { ContactMessage } from '../../types/portfolio';
import { formatDateReadable } from '../../utils/validation';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface AdminMessagesProps {
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
}

export function AdminMessages({ messages, onRefresh }: AdminMessagesProps) {
  const { lang, t, showToast } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = messages.filter((m) => {
    if (filter === 'unread') return !m.read;
    if (filter === 'read') return m.read;
    return true;
  });

  const handleToggleRead = async (msg: ContactMessage) => {
    try {
      await setMessageReadStatus(msg, !msg.read);
      await onRefresh();
      if (selected?.id === msg.id) {
        setSelected({ ...msg, read: !msg.read });
      }
      showToast(t('admin.saved'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMessage(deleteTarget.id);
      if (selected?.id === deleteTarget.id) setSelected(null);
      await onRefresh();
      showToast(t('admin.deleted'), 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Contact Messages ({messages.length})
        </h2>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800">
          {(['all', 'unread', 'read'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                filter === tab
                  ? 'bg-white dark:bg-[#0B1220] text-[#14B8A6] shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No messages in this view.
            </p>
          ) : (
            filtered.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => {
                  setSelected(msg);
                  if (!msg.read) void handleToggleRead(msg);
                }}
                className={`w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer ${
                  selected?.id === msg.id ? 'bg-teal-500/5' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span className={!msg.read ? 'font-bold text-[#14B8A6]' : ''}>
                    {msg.name} {!msg.read ? '· Unread' : ''}
                  </span>
                  <span className="tabular-nums">
                    {formatDateReadable(msg.createdAt, lang)}
                  </span>
                </div>
                <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                  {msg.subject}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {msg.message}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6">
          {!selected ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Select a message from the list to view full details.
            </p>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {selected.subject}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    From <strong className="text-slate-800 dark:text-slate-200">{selected.name}</strong> ({selected.email})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleRead(selected)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
                  >
                    {selected.read ? (
                      <>
                        <MailWarning className="w-3.5 h-3.5" />
                        Mark Unread
                      </>
                    ) : (
                      <>
                        <MailOpen className="w-3.5 h-3.5" />
                        Mark Read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selected)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-500 text-xs font-medium cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t('common.delete')}
                  </button>
                </div>
              </div>

              <div className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {selected.message}
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488]"
                >
                  Reply via Email
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('common.confirmDelete')}
        message={`Are you sure you want to permanently delete the message from "${deleteTarget?.name ?? ''}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
