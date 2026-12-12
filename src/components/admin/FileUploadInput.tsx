import React, { useRef, useState } from 'react';
import { Crop, FolderOpen, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  fetchAllMediaAdmin,
  uploadAndRegisterMedia,
} from '../../services/portfolioService';
import { StorageFolder } from '../../services/storageService';
import { MediaAsset } from '../../types/portfolio';
import { SafeImage } from '../common/SafeImage';
import { ImageCropModal } from './ImageCropModal';

interface FileUploadInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: StorageFolder;
  accept: string;
  placeholder?: string;
  presets?: { label: string; url: string }[];
  enableCrop?: boolean;
  cropAspect?: number;
  allowClear?: boolean;
}

export function FileUploadInput({
  label,
  value,
  onChange,
  folder,
  accept,
  placeholder = 'https://...',
  presets,
  enableCrop = false,
  cropAspect = 1,
  allowClear = true,
}: FileUploadInputProps) {
  const { t, showToast } = useApp();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const cropInputRef = useRef<HTMLInputElement | null>(null);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaAsset[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);

  const performUpload = async (file: File) => {
    setUploading(true);
    setProgress(0);
    try {
      const asset = await uploadAndRegisterMedia(file, folder, setProgress);
      onChange(asset.url);
      showToast('File uploaded and saved to Media Library.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await performUpload(file);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleCropSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropFile(file);
    if (cropInputRef.current) cropInputRef.current.value = '';
  };

  const openLibrary = async () => {
    setLibraryOpen(true);
    setLoadingLibrary(true);
    try {
      const items = await fetchAllMediaAdmin();
      const wantsPdfOnly = accept.includes('pdf') && !accept.includes('image');
      const wantsImageOnly = !accept.includes('pdf') && accept.includes('image');
      setLibraryItems(
        items.filter((m) => {
          const isPdf = m.mimeType === 'application/pdf' || m.name.toLowerCase().endsWith('.pdf');
          if (wantsPdfOnly) return isPdf;
          if (wantsImageOnly) return !isPdf;
          return true;
        }),
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load Media Library.', 'error');
    } finally {
      setLoadingLibrary(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#14B8A6]"
        />

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />

        <input
          ref={cropInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleCropSelect}
          className="hidden"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C2E] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-[#14B8A6] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-[#14B8A6]" aria-hidden="true" />
            {uploading ? `${t('admin.uploading')} (${progress}%)` : t('admin.uploadFile')}
          </button>

          {enableCrop && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => cropInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C2E] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-[#3B82F6] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Crop className="w-3.5 h-3.5 text-[#3B82F6]" aria-hidden="true" />
              Crop & Upload
            </button>
          )}

          <button
            type="button"
            onClick={openLibrary}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C2E] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-[#14B8A6] cursor-pointer whitespace-nowrap"
          >
            <FolderOpen className="w-3.5 h-3.5 text-[#14B8A6]" aria-hidden="true" />
            Library
          </button>

          {allowClear && value && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Remove file URL"
              className="inline-flex items-center justify-center px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-red-500 hover:bg-red-500/10 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {presets && presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">Built-in covers:</span>
          {presets.map((preset) => (
            <button
              key={preset.url}
              type="button"
              onClick={() => onChange(preset.url)}
              className="text-[11px] font-medium text-[#14B8A6] hover:underline cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      <ImageCropModal
        file={cropFile}
        aspectRatio={cropAspect}
        onCancel={() => setCropFile(null)}
        onConfirm={async (cropped) => {
          setCropFile(null);
          await performUpload(cropped);
        }}
      />

      {libraryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setLibraryOpen(false)}
        >
          <div
            className="max-w-2xl w-full max-h-[80vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C2E] p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Select from Media Library
              </h3>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {loadingLibrary ? (
              <p className="text-xs text-slate-500 py-8 text-center">Loading assets...</p>
            ) : libraryItems.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No matching assets in Media Library yet. Upload a file first.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {libraryItems.map((asset) => {
                  const isPdf = asset.mimeType === 'application/pdf';
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        onChange(asset.url);
                        setLibraryOpen(false);
                      }}
                      className="text-left rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#14B8A6] overflow-hidden bg-slate-50 dark:bg-[#0B1220] cursor-pointer"
                    >
                      <div className="aspect-video flex items-center justify-center bg-slate-100 dark:bg-slate-900 overflow-hidden">
                        {isPdf ? (
                          <span className="text-xs font-bold text-[#14B8A6]">PDF</span>
                        ) : (
                          <SafeImage
                            src={asset.url}
                            alt={asset.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <p className="p-2 text-[11px] font-medium text-slate-700 dark:text-slate-200 truncate">
                        {asset.name}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
