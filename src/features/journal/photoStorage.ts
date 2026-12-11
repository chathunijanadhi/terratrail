import { nanoid } from '@reduxjs/toolkit';
import { Directory, File, FileMode, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import type { PickedPhoto } from './photoPicker';

const maxEdge = 1600;
const maxBytes = 3 * 1024 * 1024;
const draftName = /^photo-[A-Za-z0-9_-]{21}\.jpg$/;
const sweptOwners = new Set<number>();

export type JournalPhotoDraft = { ownerId: number; filename: string; uri: string };

function draftDirectory(ownerId: number): Directory {
  if (!Number.isSafeInteger(ownerId) || ownerId <= 0) {
    throw new Error('Invalid photo owner.');
  }
  return new Directory(Paths.document, 'journal-photo-drafts', String(ownerId));
}

function tryDelete(file: File | undefined) {
  try {
    if (file?.exists) {
      file.delete();
    }
  } catch {
    // A leftover draft can be swept on a subsequent app launch.
  }
}

function prepareDirectory(ownerId: number): Directory {
  const directory = draftDirectory(ownerId);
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
  const file = new File(draftDirectory(ownerId), filename);
  if (file.exists) {
    file.delete();
  }
}
