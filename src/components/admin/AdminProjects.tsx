import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { deleteProject, upsertProject } from '../../services/portfolioService';
import {
  GENERATED_ASSETS,
  PROJECT_CATEGORIES,
  ProjectCategory,
  ProjectItem,
  PublishWorkflowStatus,
} from '../../types/portfolio';
import { slugify } from '../../utils/validation';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { FileUploadInput } from './FileUploadInput';

interface AdminProjectsProps {
  projects: ProjectItem[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM: Partial<ProjectItem> = {
  title: '',
  titleBn: '',
  slug: '',
  description: '',
  descriptionBn: '',
  problem: '',
  problemBn: '',
  solution: '',
  solutionBn: '',
  results: '',
  resultsBn: '',
  tools: [],
  category: 'Data Analysis',
  projectDate: '',
  imageUrl: '',
  demoUrl: '',
  sourceUrl: '',
  featured: false,
  status: 'published',
  published: true,
};

export function AdminProjects({ projects, onRefresh }: AdminProjectsProps) {
  const { t, showToast } = useApp();
  const [editing, setEditing] = useState<Partial<ProjectItem> | null>(null);
  const [toolsText, setToolsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openNew = () => {
    setEditing({ ...EMPTY_FORM });
    setToolsText('');
  };

  const openEdit = (item: ProjectItem) => {
    setEditing({
      ...item,
      status: item.status || (item.published ? 'published' : 'unpublished'),
    });
    setToolsText(item.tools.join(', '));
  };

  const handleSave = async (e: React.FormEvent, forcedStatus?: PublishWorkflowStatus) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title || editing.title.trim().length < 2) {
      showToast('Project title must be at least 2 characters.', 'error');
      return;
    }
    if (!editing.description || editing.description.trim().length < 10) {
      showToast('Project description must be at least 10 characters.', 'error');
      return;
    }

    setSaving(true);
    try {
      const parsedTools = toolsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const nextStatus: PublishWorkflowStatus =
        forcedStatus || editing.status || (editing.published ? 'published' : 'draft');
      await upsertProject({
        ...editing,
        slug: slugify(editing.slug || editing.title),
        tools: parsedTools,
        status: nextStatus,
        published: nextStatus === 'published',
      });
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
      await deleteProject(deleteTarget.id);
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
          Project Management ({projects.length})
        </h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      {editing && (
        <form
          onSubmit={(e) => handleSave(e)}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Title (English) *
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
                Title (Bengali)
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
                Category *
              </label>
              <select
                value={editing.category || 'Data Analysis'}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as ProjectCategory })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Completion / Project Date (e.g., March 2026)
              </label>
              <input
                type="text"
                value={editing.projectDate || ''}
                onChange={(e) => setEditing({ ...editing, projectDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                URL Slug
              </label>
              <input
                type="text"
                value={editing.slug || ''}
                placeholder="auto-generated-from-title"
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Tools &amp; Technologies (comma separated)
              </label>
              <input
                type="text"
                value={toolsText}
                placeholder="R, ggplot2, Python, Excel"
                onChange={(e) => setToolsText(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Short Description (English, min 10 chars) *
              </label>
              <textarea
                rows={3}
                required
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Short Description (Bengali)
              </label>
              <textarea
                rows={3}
                value={editing.descriptionBn || ''}
                onChange={(e) => setEditing({ ...editing, descriptionBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Problem Statement (English)
              </label>
              <textarea
                rows={3}
                value={editing.problem || ''}
                onChange={(e) => setEditing({ ...editing, problem: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Problem Statement (Bengali)
              </label>
              <textarea
                rows={3}
                value={editing.problemBn || ''}
                onChange={(e) => setEditing({ ...editing, problemBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Solution / Methodology (English)
              </label>
              <textarea
                rows={3}
                value={editing.solution || ''}
                onChange={(e) => setEditing({ ...editing, solution: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Solution / Methodology (Bengali)
              </label>
              <textarea
                rows={3}
                value={editing.solutionBn || ''}
                onChange={(e) => setEditing({ ...editing, solutionBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Key Results &amp; Findings (English)
              </label>
              <textarea
                rows={3}
                value={editing.results || ''}
                onChange={(e) => setEditing({ ...editing, results: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Key Results &amp; Findings (Bengali)
              </label>
              <textarea
                rows={3}
                value={editing.resultsBn || ''}
                onChange={(e) => setEditing({ ...editing, resultsBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
          </div>

          <FileUploadInput
            label="Project Cover Image"
            value={editing.imageUrl || ''}
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
            folder="projects"
            accept="image/jpeg,image/png,image/webp"
            enableCrop
            cropAspect={16 / 9}
            presets={[
              { label: 'Statistical Modeling Cover', url: GENERATED_ASSETS.COVER_STATS_MODELING },
              { label: 'R Computing Cover', url: GENERATED_ASSETS.COVER_R_COMPUTING },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Live Demo URL
              </label>
              <input
                type="url"
                value={editing.demoUrl || ''}
                placeholder="https://..."
                onChange={(e) => setEditing({ ...editing, demoUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                GitHub / Source Code URL
              </label>
              <input
                type="url"
                value={editing.sourceUrl || ''}
                placeholder="https://github.com/..."
                onChange={(e) => setEditing({ ...editing, sourceUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              />
              <span>Featured Project</span>
            </label>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Publish Workflow:
              </label>
              <select
                value={editing.status || (editing.published ? 'published' : 'draft')}
                onChange={(e) => {
                  const st = e.target.value as PublishWorkflowStatus;
                  setEditing({ ...editing, status: st, published: st === 'published' });
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-xs font-semibold"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSave(e, 'draft')}
              className="px-4 py-2.5 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:border-[#14B8A6] cursor-pointer"
            >
              Save Draft
            </button>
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

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden">
        {projects.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No projects yet. Click &ldquo;Add Project&rdquo; to publish your first real project.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3.5 px-5">Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {projects.map((p) => {
                  const statusLabel = p.status || (p.published ? 'published' : 'unpublished');
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-3.5 px-5 font-medium text-slate-900 dark:text-white">
                        {p.title}
                        {p.featured && (
                          <span className="ml-2 text-xs text-[#14B8A6]">· Featured</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{p.category}</td>
                      <td className="py-3.5 px-4 text-xs capitalize">
                        <span
                          className={
                            statusLabel === 'published'
                              ? 'text-[#14B8A6] font-semibold'
                              : statusLabel === 'draft'
                                ? 'text-amber-500 font-semibold'
                                : 'text-slate-400 font-semibold'
                          }
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.title}`}
                          className="p-2 rounded-lg text-slate-500 hover:text-[#14B8A6] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          aria-label={`Delete ${p.title}`}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('common.confirmDelete')}
        message={`Are you sure you want to permanently delete project "${deleteTarget?.title ?? ''}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
