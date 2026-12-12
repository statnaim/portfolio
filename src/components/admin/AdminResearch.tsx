import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { deleteResearch, upsertResearch } from '../../services/portfolioService';
import {
  RESEARCH_STATUSES,
  ResearchItem,
  ResearchReference,
  ResearchStatus,
} from '../../types/portfolio';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { FileUploadInput } from './FileUploadInput';

interface AdminResearchProps {
  items: ResearchItem[];
  onRefresh: () => Promise<void>;
}

const EMPTY_RESEARCH: Partial<ResearchItem> = {
  title: '',
  titleBn: '',
  abstract: '',
  abstractBn: '',
  authors: 'NAIM',
  category: 'Statistical Research',
  publicationDate: '',
  publicationName: '',
  doi: '',
  publicationUrl: '',
  pdfUrl: '',
  keywords: [],
  references: [],
  status: 'Working Paper',
  published: true,
};

export function AdminResearch({ items, onRefresh }: AdminResearchProps) {
  const { t, showToast } = useApp();
  const [editing, setEditing] = useState<Partial<ResearchItem> | null>(null);
  const [keywordsText, setKeywordsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ResearchItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openNew = () => {
    setEditing({ ...EMPTY_RESEARCH, references: [] });
    setKeywordsText('');
  };

  const openEdit = (item: ResearchItem) => {
    setEditing({ ...item, references: [...item.references] });
    setKeywordsText(item.keywords.join(', '));
  };

  const addReference = () => {
    if (!editing) return;
    setEditing({
      ...editing,
      references: [...(editing.references || []), { label: '', url: '' }],
    });
  };

  const updateReference = (idx: number, field: keyof ResearchReference, value: string) => {
    if (!editing) return;
    const next = [...(editing.references || [])];
    next[idx] = { ...next[idx], [field]: value };
    setEditing({ ...editing, references: next });
  };

  const removeReference = (idx: number) => {
    if (!editing) return;
    setEditing({
      ...editing,
      references: (editing.references || []).filter((_, i) => i !== idx),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title || editing.title.trim().length < 2) {
      showToast('Research title must be at least 2 characters.', 'error');
      return;
    }
    if (!editing.abstract || editing.abstract.trim().length < 10) {
      showToast('Abstract must be at least 10 characters.', 'error');
      return;
    }

    setSaving(true);
    try {
      const keywords = keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
      await upsertResearch({ ...editing, keywords });
      await onRefresh();
      setEditing(null);
      showToast(t('admin.saved'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteResearch(deleteTarget.id);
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
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Research &amp; Publications ({items.length})
        </h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Research
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Research Title (English) *
              </label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Research Title (Bengali)
              </label>
              <input
                type="text"
                value={editing.titleBn || ''}
                onChange={(e) => setEditing({ ...editing, titleBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Authors *
              </label>
              <input
                type="text"
                required
                value={editing.authors || ''}
                onChange={(e) => setEditing({ ...editing, authors: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Publication Status *
              </label>
              <select
                value={editing.status || 'Working Paper'}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as ResearchStatus })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              >
                {RESEARCH_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Research Category *
              </label>
              <input
                type="text"
                required
                value={editing.category || ''}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Publication / Working Date
              </label>
              <input
                type="text"
                value={editing.publicationDate || ''}
                onChange={(e) => setEditing({ ...editing, publicationDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Journal / Conference Name (leave blank if unpublished)
              </label>
              <input
                type="text"
                value={editing.publicationName || ''}
                onChange={(e) => setEditing({ ...editing, publicationName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                DOI (only if officially assigned)
              </label>
              <input
                type="text"
                value={editing.doi || ''}
                onChange={(e) => setEditing({ ...editing, doi: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Abstract (English, min 10 chars) *
              </label>
              <textarea
                rows={4}
                required
                value={editing.abstract || ''}
                onChange={(e) => setEditing({ ...editing, abstract: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Abstract (Bengali)
              </label>
              <textarea
                rows={4}
                value={editing.abstractBn || ''}
                onChange={(e) => setEditing({ ...editing, abstractBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Keywords (comma separated)
            </label>
            <input
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
            />
          </div>

          <FileUploadInput
            label="Research PDF Attachment"
            value={editing.pdfUrl || ''}
            onChange={(url) => setEditing({ ...editing, pdfUrl: url })}
            folder="research"
            accept="application/pdf"
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Publication / Preprint URL
            </label>
            <input
              type="url"
              value={editing.publicationUrl || ''}
              placeholder="https://..."
              onChange={(e) => setEditing({ ...editing, publicationUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
            />
          </div>

          {/* References Builder */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Clickable References
              </span>
              <button
                type="button"
                onClick={addReference}
                className="text-xs font-semibold text-[#14B8A6] hover:underline cursor-pointer"
              >
                + Add Reference
              </button>
            </div>
            {(editing.references || []).map((ref, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Citation text"
                  value={ref.label}
                  onChange={(e) => updateReference(idx, 'label', e.target.value)}
                  className="md:col-span-6 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-xs"
                />
                <input
                  type="url"
                  placeholder="Reference URL (optional)"
                  value={ref.url || ''}
                  onChange={(e) => updateReference(idx, 'url', e.target.value)}
                  className="md:col-span-5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeReference(idx)}
                  className="md:col-span-1 text-rose-500 text-xs font-medium cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={editing.published ?? true}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
            />
            <span>Published on Public Site</span>
          </label>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488] cursor-pointer"
            >
              {saving ? 'Saving...' : t('common.save')}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden">
        {items.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No research entries yet. Click &ldquo;Add Research&rdquo; to manage working papers or publications.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3.5 px-5">Title</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Visibility</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {items.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="py-3.5 px-5 font-medium text-slate-900 dark:text-white">
                      {r.title}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{r.status}</td>
                    <td className="py-3.5 px-4 text-xs">
                      {r.published ? t('common.published') : t('common.hidden')}
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(r)}
                        aria-label={`Edit ${r.title}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-[#14B8A6] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(r)}
                        aria-label={`Delete ${r.title}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('common.confirmDelete')}
        message={`Are you sure you want to permanently delete research item "${deleteTarget?.title ?? ''}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
