import { nanoid } from '@reduxjs/toolkit';

import type { PickedPhoto } from './photoPicker';
import type { JournalPhotoDraft } from './photoStorage';

export type { JournalPhotoDraft } from './photoStorage';
export { serializeJournalPhotos } from './photoQueue';

const storeName = 'photos';
const filenamePattern = /^photo-[A-Za-z0-9_-]{21}\.jpg$/;
const maxEdge = 1600;
const maxBytes = 3 * 1024 * 1024;
const maxInputBytes = 25 * 1024 * 1024;
const drafts = new Map<string, Blob>();

function key(ownerId: number, filename: string) {
  if (!Number.isSafeInteger(ownerId) || ownerId < 1 || !filenamePattern.test(filename)) {
    throw new Error('Invalid journal photo reference.');
  }
  return `${ownerId}/${filename}`;
}

async function transaction<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('terratrail-journal', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const change = database.transaction(storeName, mode);
      const request = operation(change.objectStore(storeName));
      change.oncomplete = () => resolve(request.result);
      change.onabort = () => reject(change.error ?? new Error('Photo storage transaction was cancelled.'));
    });
  } finally {
    database.close();
  }
}

function previewUri(photo: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(photo);
  });
}

async function normalizePhoto(file: File): Promise<Blob> {
  if (!file.size || file.size > maxInputBytes) {
    throw new Error('The photo file size is invalid.');
  }
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Image processing is unavailable.');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const photo = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.78));
    if (!photo || photo.type !== 'image/jpeg' || !photo.size || photo.size > maxBytes) {
      throw new Error('The prepared photo is invalid.');
    }
    return photo;
  } finally {
    bitmap.close();
  }
}

export async function storeJournalPhotoDraft(ownerId: number, source: PickedPhoto): Promise<JournalPhotoDraft> {
  if (!source.file) throw new Error('Choose a local image file.');
  const filename = `photo-${nanoid()}.jpg`;
  const draftKey = key(ownerId, filename);
  const photo = await normalizePhoto(source.file);
  const uri = await previewUri(photo);
  drafts.set(draftKey, photo);
  return { ownerId, filename, uri };
}

export function discardJournalPhotoDraft({ ownerId, filename }: Pick<JournalPhotoDraft, 'ownerId' | 'filename'>): void {
  drafts.delete(key(ownerId, filename));
}

export async function prepareSavedJournalPhoto(draft: JournalPhotoDraft): Promise<string> {
  const photo = drafts.get(key(draft.ownerId, draft.filename));
  if (!photo) throw new Error('The photo draft is unavailable.');
  const filename = `photo-${nanoid()}.jpg`;
  const savedKey = key(draft.ownerId, filename);
  const bytes = await photo.arrayBuffer();
  await transaction('readwrite', (store) => store.add(bytes, savedKey));
  return filename;
}

export async function getSavedJournalPhotoUri(ownerId: number, filename: string): Promise<string | null> {
  try {
    const savedKey = key(ownerId, filename);
    const bytes: ArrayBuffer | undefined = await transaction('readonly', (store) => store.get(savedKey));
    return bytes && bytes.byteLength >= 3 && bytes.byteLength <= maxBytes
      ? await previewUri(new Blob([bytes], { type: 'image/jpeg' }))
      : null;
  } catch {
    return null;
  }
}

export async function discardSavedJournalPhoto(ownerId: number, filename: string): Promise<void> {
  try {
    const savedKey = key(ownerId, filename);
    await transaction('readwrite', (store) => store.delete(savedKey));
  } catch {
    // A cleanup failure must not invalidate the committed journal entry.
  }
}

export function reconcileSavedJournalPhotos(_ownerId: number, _retained: ReadonlySet<string>): void {
  // Another browser tab may be between writing the blob and committing its journal metadata.
  // Delete only the exact files replaced, removed, or rolled back by their owning operation.
}
