import React, { useRef, useState } from 'react';
import {
  Bold,
  Code,
  Eye,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  deleteBlog,
  uploadAndRegisterMedia,
  upsertBlog,
} from '../../services/portfolioService';
import {
  BlogArticle,
  BlogStatus,
  GENERATED_ASSETS,
  Language,
} from '../../types/portfolio';
import { SafeMarkdown } from '../../utils/markdown';
import { calculateReadingTime, slugify } from '../../utils/validation';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { FileUploadInput } from './FileUploadInput';

interface AdminBlogsProps {
  articles: BlogArticle[];
  onRefresh: () => Promise<void>;
}

const EMPTY_BLOG: Partial<BlogArticle> = {
  title: '',
  titleBn: '',
  slug: '',
  excerpt: '',
  excerptBn: '',
  content: '',
  contentBn: '',
  coverImage: '',
  category: 'Statistical Thinking',
  tags: [],
  readingTimeMinutes: 3,
  status: 'draft',
  featured: false,
};

export function AdminBlogs({ articles, onRefresh }: AdminBlogsProps) {
  const { t, showToast } = useApp();
  const [editing, setEditing] = useState<Partial<BlogArticle> | null>(null);
  const [editLang, setEditLang] = useState<Language>('en');
  const [tagsText, setTagsText] = useState('');
  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BlogArticle | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [insertingImage, setInsertingImage] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const inlineImageInputRef = useRef<HTMLInputElement | null>(null);

  const openNew = () => {
    setEditing({ ...EMPTY_BLOG });
    setTagsText('');
    setPreviewMarkdown(false);
    setEditLang('en');
  };

  const openEdit = (item: BlogArticle) => {
    setEditing({ ...item });
    setTagsText(item.tags.join(', '));
    setPreviewMarkdown(false);
    setEditLang('en');
  };

  const insertSnippet = (before: string, after = '', placeholder = '') => {
    if (!editing) return;
    const field = editLang === 'bn' ? 'contentBn' : 'content';
    const current = (editing[field] as string) || '';
    const el = textareaRef.current;
    if (!el) {
      setEditing({ ...editing, [field]: `${current}${before}${placeholder}${after}` });
      return;
    }
    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const selected = current.slice(start, end) || placeholder;
    const next = `${current.slice(0, start)}${before}${selected}${after}${current.slice(end)}`;
    setEditing({ ...editing, [field]: next });
    setTimeout(() => {
      el.focus();
      const cursor = start + before.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    }, 0);
  };

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setInsertingImage(true);
    try {
      const asset = await uploadAndRegisterMedia(file, 'blog');
      insertSnippet(`\n![${file.name.replace(/\.[^.]+$/, '')}](${asset.url})\n`);
      showToast('Image uploaded and inserted into article.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setInsertingImage(false);
      if (inlineImageInputRef.current) inlineImageInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent, forcedStatus?: BlogStatus) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title || editing.title.trim().length < 2) {
      showToast('Article title must be at least 2 characters.', 'error');
      return;
    }
    if (!editing.excerpt || editing.excerpt.trim().length < 10) {
      showToast('Excerpt must be at least 10 characters.', 'error');
      return;
    }
    if (!editing.content || editing.content.trim().length < 10) {
      showToast('Article content must be at least 10 characters.', 'error');
      return;
    }

    setSaving(true);
    try {
      const tags = tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const nextStatus = forcedStatus || editing.status || 'draft';
      await upsertBlog({
        ...editing,
        slug: slugify(editing.slug || editing.title),
        tags,
        readingTimeMinutes: calculateReadingTime(editing.content),
        status: nextStatus,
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

  const handleToggleStatus = async (item: BlogArticle) => {
    try {
      const nextStatus: BlogStatus =
        item.status === 'published' ? 'unpublished' : 'published';
      await upsertBlog({ ...item, status: nextStatus });
      await onRefresh();
      showToast(t('admin.saved'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteBlog(deleteTarget.id);
      await onRefresh();
      showToast(t('admin.deleted'), 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const activeContent =
    editLang === 'bn' ? editing?.contentBn || '' : editing?.content || '';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Blog &amp; Articles ({articles.length})
        </h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Write Article
        </button>
      </div>

      {editing && (
        <form
          onSubmit={(e) => handleSave(e)}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-5"
        >
          {/* Language Switcher for Editor */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              {(['en', 'bn'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setEditLang(code)}
                  className={`px-3.5 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold cursor-pointer ${
                    editLang === code
                      ? 'bg-[#14B8A6] text-slate-950'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {code === 'en' ? 'English Content *' : 'বাংলা Content'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.featured)}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                />
                Featured Article
              </label>

              <select
                value={editing.status || 'draft'}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as BlogStatus })}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-xs font-semibold"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {editLang === 'en' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Article Title (English) *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Article Title (বাংলা)
                </label>
                <input
                  type="text"
                  value={editing.titleBn || ''}
                  onChange={(e) => setEditing({ ...editing, titleBn: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
            )}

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
                Category *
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
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsText}
                placeholder="R, Regression, Statistics"
                onChange={(e) => setTagsText(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
          </div>

          {editLang === 'en' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Excerpt (English, min 10 chars) *
              </label>
              <textarea
                rows={2}
                required
                value={editing.excerpt || ''}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Excerpt (বাংলা)
              </label>
              <textarea
                rows={2}
                value={editing.excerptBn || ''}
                onChange={(e) => setEditing({ ...editing, excerptBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
          )}

          <FileUploadInput
            label="Cover Image"
            value={editing.coverImage || ''}
            onChange={(url) => setEditing({ ...editing, coverImage: url })}
            folder="blog"
            accept="image/jpeg,image/png,image/webp"
            enableCrop
            cropAspect={16 / 9}
            presets={[
              { label: 'Data Literacy Cover', url: GENERATED_ASSETS.COVER_BLOG_LITERACY },
              { label: 'Statistical Modeling Cover', url: GENERATED_ASSETS.COVER_STATS_MODELING },
            ]}
          />

          {/* Rich Editor + Formatting Toolbar */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Article Body ({editLang.toUpperCase()}) {editLang === 'en' ? '*' : ''}
              </label>
              <button
                type="button"
                onClick={() => setPreviewMarkdown((p) => !p)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14B8A6] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                {previewMarkdown ? 'Back to Editor' : 'Preview Before Publishing'}
              </button>
            </div>

            {!previewMarkdown && (
              <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220]">
                <input
                  ref={inlineImageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleInlineImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  title="Heading 2"
                  onClick={() => insertSnippet('\n## ', '\n', 'Section Heading')}
                  className="p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Heading2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Heading 3"
                  onClick={() => insertSnippet('\n### ', '\n', 'Subheading')}
                  className="p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Heading3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Bold"
                  onClick={() => insertSnippet('**', '**', 'bold text')}
                  className="p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Italic"
                  onClick={() => insertSnippet('*', '*', 'italic text')}
                  className="p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Italic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Bullet List"
                  onClick={() => insertSnippet('\n- ', '', 'List item')}
                  className="p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Numbered List"
                  onClick={() => insertSnippet('\n1. ', '', 'Step one')}
                  className="p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <ListOrdered className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Insert Link"
                  onClick={() => insertSnippet('[', '](https://example.com)', 'Link text')}
                  className="p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Link2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Code Block"
                  onClick={() => insertSnippet('\n```r\n', '\n```\n', 'summary(model)')}
                  className="p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Code className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={insertingImage}
                  onClick={() => inlineImageInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#14B8A6]/15 text-[#14B8A6] text-xs font-semibold hover:bg-[#14B8A6]/25 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  {insertingImage ? 'Uploading...' : 'Insert Image'}
                </button>
              </div>
            )}

            {previewMarkdown ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] p-5 min-h-[240px]">
                <SafeMarkdown content={activeContent} />
              </div>
            ) : (
              <textarea
                ref={textareaRef}
                rows={10}
                required={editLang === 'en'}
                placeholder="Write using the formatting toolbar above or Markdown (# Heading, **bold**, `code`, ![caption](url), - list items)..."
                value={activeContent}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    [editLang === 'bn' ? 'contentBn' : 'content']: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm font-mono"
              />
            )}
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
              type="button"
              disabled={saving}
              onClick={(e) => handleSave(e, 'unpublished')}
              className="px-4 py-2.5 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:border-amber-500 cursor-pointer"
            >
              Unpublish
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSave(e, 'published')}
              className="px-5 py-2.5 min-h-[40px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488] cursor-pointer"
            >
              {saving ? 'Saving...' : 'Publish Article'}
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
        {articles.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No blog articles yet. Click &ldquo;Write Article&rdquo; to draft or publish your first post.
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
                {articles.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="py-3.5 px-5 font-medium text-slate-900 dark:text-white">
                      {post.title}
                      {post.featured && (
                        <span className="ml-2 text-xs text-[#14B8A6]">· Featured</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{post.category}</td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(post)}
                        className={`text-xs font-semibold capitalize cursor-pointer ${
                          post.status === 'published'
                            ? 'text-[#14B8A6]'
                            : post.status === 'draft'
                              ? 'text-amber-500'
                              : 'text-slate-400'
                        }`}
                      >
                        {post.status === 'published'
                          ? t('common.published')
                          : post.status === 'draft'
                            ? t('common.draft')
                            : t('common.hidden')}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(post)}
                        aria-label={`Edit ${post.title}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-[#14B8A6] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(post)}
                        aria-label={`Delete ${post.title}`}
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
        message={`Are you sure you want to permanently delete article "${deleteTarget?.title ?? ''}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
