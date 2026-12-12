import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { storage } from '../firebase/config';

export type StorageFolder =
  | 'profile'
  | 'hero'
  | 'media'
  | 'projects'
  | 'research'
  | 'blog'
  | 'certificates'
  | 'cv';

export interface UploadedFileResult {
  url: string;
  storagePath: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  folder: StorageFolder;
}

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export function validateUploadFile(file: File): void {
  const mime = (file.type || '').toLowerCase();
  const lowerName = file.name.toLowerCase();
  const isPdf = mime === 'application/pdf' || lowerName.endsWith('.pdf');
  const isImage =
    ALLOWED_IMAGE_MIME.has(mime) ||
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.webp');

  if (!isPdf && !isImage) {
    throw new Error('Only JPG, JPEG, PNG, WebP images and PDF documents are permitted.');
  }

  const maxBytes = isPdf ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(isPdf ? 'PDF must be smaller than 10 MB.' : 'Image must be smaller than 5 MB.');
  }
}

export async function uploadPortfolioFileDetailed(
  file: File,
  folder: StorageFolder,
  onProgress?: (percent: number) => void,
): Promise<UploadedFileResult> {
  validateUploadFile(file);

  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const storagePath = `portfolio/${folder}/${Date.now()}-${cleanName}`;
  const storageRef = ref(storage, storagePath);
  const contentType = file.type || (cleanName.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, { contentType });

    task.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (err) => {
        reject(
          new Error(
            err.message ||
              'Upload failed. Ensure Firebase Storage is enabled and storage.rules are deployed.',
          ),
        );
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({
            url,
            storagePath,
            name: file.name.slice(0, 180),
            mimeType: contentType,
            sizeBytes: file.size,
            folder,
          });
        } catch (err) {
          reject(err);
        }
      },
    );
  });
}

export async function deleteStorageFile(storagePath?: string): Promise<void> {
  if (!storagePath || !storagePath.startsWith('portfolio/')) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch (err) {
    // Ignore already-deleted object errors; surface permission or unexpected issues
    const code = (err as { code?: string })?.code;
    if (code && code !== 'storage/object-not-found') {
      throw err;
    }
  }
}

export async function uploadPortfolioFile(
  file: File,
  folder: StorageFolder,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const res = await uploadPortfolioFileDetailed(file, folder, onProgress);
  return res.url;
}
