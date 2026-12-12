import { db } from '../database/db';
import type { UploadedFile } from '../types/models';

const ALLOWED_MIME_PREFIXES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'audio/wav', 'audio/mpeg', 'audio/ogg', 'audio/webm'];
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function saveLocalFile(file: File): Promise<UploadedFile> {
  if (!ALLOWED_MIME_PREFIXES.includes(file.type)) {
    throw new Error(`نوع الملف غير مدعوم (${file.type || 'unknown'})`);
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('حجم الملف يتجاوز الحد الأقصى المسموح (5 ميجابايت)');
  }

  const record: UploadedFile = {
    id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    mimeType: file.type,
    size: file.size,
    blob: file,
    createdAt: Date.now(),
  };
  await db.uploadedFiles.add(record);
  return record;
}

export async function getStorageUsage(): Promise<{ usedBytes: number; quotaBytes: number }> {
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    const est = await navigator.storage.estimate();
    return { usedBytes: est.usage ?? 0, quotaBytes: est.quota ?? 0 };
  }
  return { usedBytes: 0, quotaBytes: 0 };
}
