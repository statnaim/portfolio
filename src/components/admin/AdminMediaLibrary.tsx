import React, { useRef, useState } from 'react';
import {
  Copy,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  deleteMediaAsset,
  replaceMediaAsset,
  uploadAndRegisterMedia,
} from '../../services/portfolioService';
import { StorageFolder } from '../../services/storageService';
import { MediaAsset } from '../../types/portfolio';
import { formatDateReadable } from '../../utils/validation';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { SafeImage } from '../common/SafeImage';

interface AdminMediaLibraryProps {
  mediaList: MediaAsset[];
  onMediaChange: (items: MediaAsset[]) => void;
}

const FOLDERS: StorageFolder[] = [
  'media',
  'profile',
  'hero',
  'projects',
  'research',
  'blog',
  'certificates',
  'cv',
];

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminMediaLibrary({ mediaList, onMediaChange }: AdminMediaLibraryProps) {
  const { lang, showToast, t } = useApp();
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const [folder, setFolder] = useState<StorageFolder>('media');
  const [filterFolder, setFilterFolder] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [replaceTarget, setReplaceTarget] = useState<MediaAsset | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = mediaList.filter((item) => {
    const matchesFolder = filterFolder === 'ALL' || item.folder === filterFolder;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.folder.toLowerCase().includes(q) ||
      item.mimeType.toLowerCase().includes(q);
    return matchesFolder && matchesQuery;
  });

  const handleUploadNew = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    try {
      const asset = await uploadAndRegisterMedia(file, folder, setProgress);
      onMediaChange([asset, ...mediaList]);
      showToast(t('admin.media.uploaded'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
      if (uploadInputRef.current) uploadInputRef.current.value = '';
    }
  };

  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replaceTarget) return;
    setUploading(true);
    setProgress(0);
    try {
      const updated = await replaceMediaAsset(replaceTarget, file, setProgress);
      onMediaChange(mediaList.map((m) => (m.id === updated.id ? updated : m)));
      showToast(t('admin.media.replaced'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Replace failed.', 'error');
    } finally {
      setUploading(false);
      setReplaceTarget(null);
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMediaAsset(deleteTarget);
      onMediaChange(mediaList.filter((m) => m.id !== deleteTarget.id));
      showToast(t('admin.deleted'), 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast(t('admin.media.copied'), 'success');
    } catch {
      showToast('Copy failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-[#14B8A6]" aria-hidden="true" />
              {t('admin.media.title')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('admin.media.subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value as StorageFolder)}
              aria-label="Upload folder"
              className="px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              {FOLDERS.map((f) => (
                <option key={f} value={f}>
                  /{f}
                </option>
              ))}
            </select>

            <input
              ref={uploadInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
              onChange={handleUploadNew}
              className="hidden"
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
              onChange={handleReplaceFile}
              className="hidden"
            />

            <button
              type="button"
              disabled={uploading}
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#14B8A6] hover:bg-[#0D9488] text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              {uploading ? `${t('admin.uploading')} (${progress}%)` : t('admin.media.uploadBtn')}
            </button>
          </div>
        </div>

        {/* Search & Folder Filters */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('admin.media.searchPlaceholder')}
              className="w-full pl-10 pr-4 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#14B8A6]"
            />
          </div>
          <select
            value={filterFolder}
            onChange={(e) => setFilterFolder(e.target.value)}
            aria-label="Filter folder"
            className="px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">All folders ({mediaList.length})</option>
            {FOLDERS.map((f) => (
              <option key={f} value={f}>
                {f} ({mediaList.filter((m) => m.folder === f).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Asset Grid */}
      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
          {t('admin.media.empty')}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isPdf = item.mimeType === 'application/pdf' || item.name.toLowerCase().endsWith('.pdf');
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => !isPdf && setPreviewAsset(item)}
                  className={`aspect-video w-full bg-slate-100 dark:bg-[#0B1220] flex items-center justify-center overflow-hidden ${
                    isPdf ? 'cursor-default' : 'cursor-pointer group'
                  }`}
                >
                  {isPdf ? (
                    <div className="flex flex-col items-center gap-2 text-slate-500 dark:text-slate-400">
                      <FileText className="w-10 h-10 text-[#14B8A6]" aria-hidden="true" />
                      <span className="text-xs font-semibold uppercase tracking-wider">PDF Document</span>
                    </div>
                  ) : (
                    <SafeImage
                      src={item.url}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate" title={item.name}>
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      /{item.folder} · {formatBytes(item.sizeBytes)} ·{' '}
                      {formatDateReadable(item.createdAt, lang) || 'Recent'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item.url)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#14B8A6] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#14B8A6]" aria-hidden="true" />
                      Copy URL
                    </button>

                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => {
                        setReplaceTarget(item);
                        replaceInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#3B82F6] cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#3B82F6]" aria-hidden="true" />
                      Replace
                    </button>

                    {!isPdf && (
                      <button
                        type="button"
                        onClick={() => setPreviewAsset(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#14B8A6] cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                        Preview
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium text-red-500 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Image Preview Lightbox */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            className="max-w-3xl w-full rounded-2xl border border-slate-700 bg-[#111C2E] p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-white truncate">{previewAsset.name}</p>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-hidden rounded-xl bg-[#0B1220] flex items-center justify-center">
              <SafeImage
                src={previewAsset.url}
                alt={previewAsset.name}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media File?"
        message={`This will permanently delete "${deleteTarget?.name ?? ''}" from Firebase Storage and Media Library. Any section still referencing this URL will show a fallback.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
