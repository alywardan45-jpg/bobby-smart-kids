import { db } from '../database/db';
import type { UploadedFile } from '../types/models';

const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB
const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB

type DetectedKind = 'image/png' | 'image/jpeg' | 'image/webp' | 'audio/wav' | 'audio/mpeg' | 'audio/ogg';

export function detectMagicMime(bytes: Uint8Array): DetectedKind | null {
  if (bytes.length < 12) return null;
  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  // RIFF....WEBP or RIFF....WAVE
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
    const tag = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (tag === 'WEBP') return 'image/webp';
    if (tag === 'WAVE') return 'audio/wav';
  }
  // OGG: OggS
  if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) {
    return 'audio/ogg';
  }
  // MP3: ID3 or MPEG sync FF FB / FF F3 / FF F2
  if (
    (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
    (bytes[0] === 0xff && (bytes[1] === 0xfb || bytes[1] === 0xf3 || bytes[1] === 0xf2))
  ) {
    return 'audio/mpeg';
  }
  return null;
}

export async function saveLocalFile(file: File): Promise<UploadedFile> {
  if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
    throw new Error('ملفات SVG غير مسموح برفعها لأسباب أمنية');
  }
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const detected = detectMagicMime(head);
  if (!detected) {
    throw new Error('صيغة الملف غير مدعومة أو محتواه لا يطابق صيغة صورة/صوت صالحة');
  }

  const isAudio = detected.startsWith('audio/');
  const limit = isAudio ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > limit) {
    throw new Error(`حجم الملف يتجاوز الحد المسموح (${isAudio ? '5MB' : '3MB'})`);
  }

  const record: UploadedFile = {
    id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: file.name.replace(/[<>:"/\\|?*]/g, '_'),
    mimeType: detected,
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

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    return navigator.storage.persist().catch(() => false);
  }
  return false;
}
