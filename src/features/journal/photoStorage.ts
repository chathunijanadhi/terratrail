import { nanoid } from '@reduxjs/toolkit';
import { Directory, File, FileMode, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import type { PickedPhoto } from './photoPicker';

const maxEdge = 1600;
const maxBytes = 3 * 1024 * 1024;
const draftName = /^photo-[A-Za-z0-9_-]{21}\.jpg$/;
const sweptOwners = new Set<number>();
const pendingPhotoOperations = new Map<number, Promise<void>>();

export type JournalPhotoDraft = { ownerId: number; filename: string; uri: string };

function ownerDirectory(ownerId: number, root: 'journal-photo-drafts' | 'journal-photos'): Directory {
  if (!Number.isSafeInteger(ownerId) || ownerId <= 0) {
    throw new Error('Invalid photo owner.');
  }
  return new Directory(Paths.document, root, String(ownerId));
}

function tryDelete(file: File | undefined) {
  try {
    if (file?.exists) {
      file.delete();
    }
  } catch {
    // A later draft sweep or attachment reconciliation can retry cleanup.
  }
}

function prepareDirectory(ownerId: number): Directory {
  const directory = ownerDirectory(ownerId, 'journal-photo-drafts');
  directory.create({ intermediates: true, idempotent: true });
  if (!sweptOwners.has(ownerId)) {
    for (const item of directory.list()) {
      if (item instanceof File && draftName.test(item.name)) {
        tryDelete(item);
      }
    }
    sweptOwners.add(ownerId);
  }
  return directory;
}

async function normalizePhoto(source: PickedPhoto) {
  const context = ImageManipulator.manipulate(source.uri, { maxWidth: maxEdge, maxHeight: maxEdge });
  try {
    const image = await context.renderAsync();
    try {
      if (Math.max(image.width, image.height) > maxEdge) {
        throw new Error('Image dimensions exceed the limit.');
      }
      return await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.78 });
    } finally {
      image.release();
    }
  } finally {
    context.release();
  }
}

async function verifyJpeg(file: File) {
  if (!file.exists || file.size < 3 || file.size > maxBytes) {
    throw new Error('The prepared photo size is invalid.');
  }
  const handle = file.open(FileMode.ReadOnly);
  try {
    const header = await handle.readBytes(3);
    if (header[0] !== 0xff || header[1] !== 0xd8 || header[2] !== 0xff) {
      throw new Error('The prepared photo is not a JPEG.');
    }
  } finally {
    handle.close();
  }
}

export async function storeJournalPhotoDraft(ownerId: number, source: PickedPhoto): Promise<JournalPhotoDraft> {
  if (!/^(file|content):\/\//.test(source.uri)) {
    throw new Error('The photo must be a local image.');
  }
  const directory = prepareDirectory(ownerId);
  const filename = `photo-${nanoid()}.jpg`;
  const destination = new File(directory, filename);
  if (destination.exists) {
    throw new Error('The new photo filename is already in use.');
  }
  const normalized = await normalizePhoto(source);
  const cachePrefix = Paths.cache.uri.replace(/\/?$/, '/');
  if (!normalized.uri.startsWith(cachePrefix) || normalized.uri === source.uri) {
    throw new Error('The normalized photo is not an app cache file.');
  }
  const temporary = new File(normalized.uri);
  try {
    await verifyJpeg(temporary);
    await temporary.copy(destination);
    await verifyJpeg(destination);
    return { ownerId, filename, uri: destination.uri };
  } catch (error) {
    tryDelete(destination);
    throw error;
  } finally {
    tryDelete(temporary);
  }
}

export function discardJournalPhotoDraft({ ownerId, filename }: Pick<JournalPhotoDraft, 'ownerId' | 'filename'>): void {
  if (!draftName.test(filename)) {
    throw new Error('Invalid photo draft name.');
  }
  const file = new File(ownerDirectory(ownerId, 'journal-photo-drafts'), filename);
  if (file.exists) {
    file.delete();
  }
}

function savedFile(ownerId: number, filename: string): File {
  if (!draftName.test(filename)) {
    throw new Error('Invalid journal photo name.');
  }
  return new File(ownerDirectory(ownerId, 'journal-photos'), filename);
}

export async function prepareSavedJournalPhoto(draft: JournalPhotoDraft): Promise<string> {
  if (!draftName.test(draft.filename)) {
    throw new Error('Invalid photo draft name.');
  }
  const source = new File(ownerDirectory(draft.ownerId, 'journal-photo-drafts'), draft.filename);
  await verifyJpeg(source);

  const directory = ownerDirectory(draft.ownerId, 'journal-photos');
  directory.create({ intermediates: true, idempotent: true });
  const filename = `photo-${nanoid()}.jpg`;
  const target = new File(directory, filename);
  if (target.exists) {
    throw new Error('The new photo filename is already in use.');
  }
  try {
    await source.copy(target);
    await verifyJpeg(target);
    return filename;
  } catch (error) {
    tryDelete(target);
    throw error;
  }
}

export function getSavedJournalPhotoUri(ownerId: number, filename: string): string | null {
  try {
    const file = savedFile(ownerId, filename);
    return file.exists && file.size >= 3 && file.size <= maxBytes ? file.uri : null;
  } catch {
    return null;
  }
}

export function discardSavedJournalPhoto(ownerId: number, filename: string) {
  try {
    if (draftName.test(filename)) {
      tryDelete(savedFile(ownerId, filename));
    }
  } catch {
    // A later journal load can retry cleanup.
  }
}

export function reconcileSavedJournalPhotos(ownerId: number, retained: ReadonlySet<string>) {
  try {
    const directory = ownerDirectory(ownerId, 'journal-photos');
    if (directory.exists) {
      for (const file of directory.list()) {
        if (file instanceof File && draftName.test(file.name) && !retained.has(file.name)) {
          tryDelete(file);
        }
      }
    }
  } catch {
    // Unavailable file storage must not prevent journal metadata from loading.
  }
}

// A sign-in read and its cleanup wait for any in-flight attachment change for that account.
export function serializeJournalPhotos<T>(ownerId: number, operation: () => Promise<T>): Promise<T> {
  const result = (pendingPhotoOperations.get(ownerId) ?? Promise.resolve()).then(operation);
  const settled = result.then(() => undefined, () => undefined);
  pendingPhotoOperations.set(ownerId, settled);
  void settled.then(() => {
    if (pendingPhotoOperations.get(ownerId) === settled) {
      pendingPhotoOperations.delete(ownerId);
    }
  });
  return result;
}
