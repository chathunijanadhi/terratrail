/** @jest-environment node */

import { IDBFactory } from 'fake-indexeddb';

import {
  discardJournalPhotoDraft, discardSavedJournalPhoto, getSavedJournalPhotoUri,
  prepareSavedJournalPhoto, storeJournalPhotoDraft,
} from '../src/features/journal/photoStorage.web';

const jpeg = new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: 'image/jpeg' });
const file = new File(['selected photo'], 'trip.png', { type: 'image/png' });
const close = jest.fn();
const drawImage = jest.fn();
const canvas = {
  width: 0, height: 0,
  getContext: () => ({ drawImage, fillRect: jest.fn() }),
  toBlob: (callback: (value: Blob) => void) => callback(jpeg),
};

class TestFileReader {
  result: string | null = null;
  onload?: () => void;

  async readAsDataURL(photo: Blob) {
    const content = btoa(String.fromCharCode(...new Uint8Array(await photo.arrayBuffer())));
    this.result = `data:${photo.type};base64,${content}`;
    this.onload?.();
  }
}

beforeEach(() => {
  jest.clearAllMocks();
  Object.defineProperties(globalThis, {
    indexedDB: { configurable: true, value: new IDBFactory() },
    FileReader: { configurable: true, value: TestFileReader },
    document: { configurable: true, value: { createElement: () => canvas } },
    createImageBitmap: { configurable: true, value: jest.fn().mockResolvedValue({ width: 3200, height: 1600, close }) },
  });
});

test('normalizes a local file and reads the saved blob by account after discarding the draft', async () => {
  const draft = await storeJournalPhotoDraft(42, { file, uri: 'blob:picker', width: 3200, height: 1600 });
  expect(canvas).toMatchObject({ width: 1600, height: 800 });
  expect(close).toHaveBeenCalledTimes(1);
  expect(draft.uri).toBe('data:image/jpeg;base64,/9j/');
  const filename = await prepareSavedJournalPhoto(draft);
  discardJournalPhotoDraft(draft);

  await expect(prepareSavedJournalPhoto(draft)).rejects.toThrow('draft is unavailable');
  await expect(getSavedJournalPhotoUri(42, filename)).resolves.toBe(draft.uri);
  await expect(getSavedJournalPhotoUri(43, filename)).resolves.toBeNull();
  await discardSavedJournalPhoto(42, filename);
  await expect(getSavedJournalPhotoUri(42, filename)).resolves.toBeNull();
});

test('reports a database failure and keeps the prepared draft available for retry', async () => {
  const draft = await storeJournalPhotoDraft(42, { file, uri: 'blob:picker', width: 3200, height: 1600 });
  const database = globalThis.indexedDB;
  const open = jest.spyOn(database, 'open').mockImplementationOnce(() => { throw new Error('Storage blocked'); });
  await expect(prepareSavedJournalPhoto(draft)).rejects.toThrow('Storage blocked');
  open.mockRestore();
  const filename = await prepareSavedJournalPhoto(draft);
  discardJournalPhotoDraft(draft);
  await expect(getSavedJournalPhotoUri(42, filename)).resolves.toBe(draft.uri);
});
