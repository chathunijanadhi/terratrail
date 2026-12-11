import { Directory, File, FileMode, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import {
  discardJournalPhotoDraft, discardSavedJournalPhoto, getSavedJournalPhotoUri, prepareSavedJournalPhoto,
  reconcileSavedJournalPhotos, storeJournalPhotoDraft,
} from '../src/features/journal/photoStorage';

jest.mock('expo-file-system', () => ({
  Directory: jest.fn(),
  File: jest.fn(),
  FileMode: { ReadOnly: 'read' },
  Paths: { document: { uri: 'file:///app/Documents/' }, cache: { uri: 'file:///app/cache' } },
}));
jest.mock('expo-image-manipulator', () => ({
  ImageManipulator: { manipulate: jest.fn() },
  SaveFormat: { JPEG: 'jpeg' },
}));

const picked = { uri: 'file:///gallery/original.heic', width: 3000, height: 2000 };
const normalizedUri = 'file:///app/cache/ImageManipulator/output.jpg';
const jpegHeader = Uint8Array.from([0xff, 0xd8, 0xff]);

function setupFiles({ badDestination = false }: { badDestination?: boolean } = {}) {
  const dir = {
    create: jest.fn(),
    list: jest.fn(() => []),
    uri: 'file:///app/Documents/journal-photo-drafts/42/',
  };
  const destinationHandle = {
    readBytes: jest.fn(async () => badDestination ? Uint8Array.from([0, 0, 0]) : jpegHeader),
    close: jest.fn(),
  };
  const temporaryHandle = { readBytes: jest.fn(async () => jpegHeader), close: jest.fn() };
  const destination = {
    uri: '',
    exists: false,
    size: 120,
    open: jest.fn(() => destinationHandle),
    delete: jest.fn(),
  };
  const temporary = {
    exists: true,
    size: 120,
    open: jest.fn(() => temporaryHandle),
    copy: jest.fn(async () => { destination.exists = true; }),
    delete: jest.fn(),
  };

  jest.mocked(Directory).mockImplementation(() => dir as unknown as Directory);
  jest.mocked(File).mockImplementation((root, filename) => {
    if (root === normalizedUri) {
      return temporary as unknown as File;
    }
    if (root !== (dir as unknown as Directory) || !filename) {
      throw new Error('Unexpected file construction');
    }
    destination.uri = dir.uri + filename;
    return destination as unknown as File;
  });

  const image = {
    width: 1600,
    height: 1067,
    saveAsync: jest.fn(async () => ({ uri: normalizedUri })),
    release: jest.fn(),
  };
  const context = { renderAsync: jest.fn(async () => image), release: jest.fn() };
  jest.mocked(ImageManipulator.manipulate).mockReturnValue(context as unknown as ReturnType<typeof ImageManipulator.manipulate>);

  return { dir, destination, destinationHandle, temporary, temporaryHandle, image, context };
}

afterEach(() => {
  jest.resetAllMocks();
});

test('normalizes a photo and verifies the JPEG copied into the supplied owner’s document directory', async () => {
  const { dir, destination, temporary, destinationHandle, temporaryHandle, image, context } = setupFiles();
  const draft = await storeJournalPhotoDraft(42, picked);

  expect(Directory).toHaveBeenCalledWith(Paths.document, 'journal-photo-drafts', '42');
  expect(dir.create).toHaveBeenCalledWith({ intermediates: true, idempotent: true });
  expect(ImageManipulator.manipulate).toHaveBeenCalledWith(picked.uri, { maxWidth: 1600, maxHeight: 1600 });
  expect(image.saveAsync).toHaveBeenCalledWith({ format: SaveFormat.JPEG, compress: 0.78 });
  expect(draft.filename).toMatch(/^photo-[\w-]{21}\.jpg$/);
  expect(draft.uri).toBe(dir.uri + draft.filename);
  expect(temporary.copy).toHaveBeenCalledWith(destination);
  expect(destination.open).toHaveBeenCalledWith(FileMode.ReadOnly);
  expect(destinationHandle.readBytes).toHaveBeenCalledWith(3);
  expect(destinationHandle.close).toHaveBeenCalledTimes(1);
  expect(temporaryHandle.close).toHaveBeenCalledTimes(1);
  expect(temporary.delete).toHaveBeenCalledTimes(1);
  expect(destination.delete).not.toHaveBeenCalled();
  expect(context.release).toHaveBeenCalledTimes(1);
  expect(image.release).toHaveBeenCalledTimes(1);
  expect(File).not.toHaveBeenCalledWith(picked.uri);
});

test('removes its temporary and copied files when destination verification fails', async () => {
  const { destination, temporary } = setupFiles({ badDestination: true });
  await expect(storeJournalPhotoDraft(42, picked)).rejects.toThrow('not a JPEG');
  expect(destination.delete).toHaveBeenCalledTimes(1);
  expect(temporary.delete).toHaveBeenCalledTimes(1);
});

test('does not construct files for remote photo input, invalid owners or unsafe draft names', async () => {
  await expect(storeJournalPhotoDraft(42, { ...picked, uri: 'https://example.com/photo.jpg' })).rejects.toThrow('local image');
  await expect(storeJournalPhotoDraft(0, picked)).rejects.toThrow('Invalid photo owner');
  expect(() => discardJournalPhotoDraft({ ownerId: 42, filename: '../original.jpg' })).toThrow('Invalid photo draft name');
  expect(File).not.toHaveBeenCalled();
  expect(Directory).not.toHaveBeenCalled();
});

test('discards a draft by reconstructing its per-owner path from the filename', async () => {
  const { destination } = setupFiles();
  const draft = await storeJournalPhotoDraft(42, picked);
  discardJournalPhotoDraft({ ownerId: draft.ownerId, filename: draft.filename });
  expect(Directory).toHaveBeenLastCalledWith(Paths.document, 'journal-photo-drafts', '42');
  expect(destination.delete).toHaveBeenCalledTimes(1);
});

test('promotes a verified draft to its owner’s saved directory and resolves it by basename', async () => {
  const draft = { ownerId: 42, filename: 'photo-AAAAAAAAAAAAAAAAAAAAA.jpg', uri: picked.uri };
  const drafts = {};
  const savedDirectory = { create: jest.fn() };
  const handle = { readBytes: jest.fn(async () => jpegHeader), close: jest.fn() };
  const target = { uri: '', exists: false, size: 120, open: () => handle, delete: jest.fn() };
  const source = {
    exists: true, size: 120, open: () => handle,
    copy: jest.fn(async () => { target.exists = true; }),
  };
  jest.mocked(Directory).mockImplementation((_root, directory) =>
    (directory === 'journal-photo-drafts' ? drafts : savedDirectory) as Directory);
  jest.mocked(File).mockImplementation((root, filename) => {
    target.uri = `file:///app/Documents/journal-photos/42/${filename}`;
    return (root === drafts ? source : target) as unknown as File;
  });

  const filename = await prepareSavedJournalPhoto(draft);
  expect(filename).toMatch(/^photo-[\w-]{21}\.jpg$/);
  expect(Directory).toHaveBeenCalledWith(Paths.document, 'journal-photos', '42');
  expect(File).toHaveBeenCalledWith(drafts, draft.filename);
  expect(File).not.toHaveBeenCalledWith(picked.uri);
  expect(source.copy).toHaveBeenCalledWith(target);
  expect(handle.close).toHaveBeenCalledTimes(2);
  expect(getSavedJournalPhotoUri(42, filename)).toBe(target.uri);
  expect(getSavedJournalPhotoUri(42, '../other.jpg')).toBeNull();
  discardSavedJournalPhoto(42, filename);
  expect(target.delete).toHaveBeenCalledTimes(1);
});

test('cleans up only generated files with no saved reference', () => {
  const retained = 'photo-AAAAAAAAAAAAAAAAAAAAA.jpg';
  const files = [retained, 'photo-BBBBBBBBBBBBBBBBBBBBB.jpg', 'unrelated.jpg'].map((name) =>
    Object.setPrototypeOf({ name, exists: true, delete: jest.fn() }, File.prototype));
  jest.mocked(Directory).mockImplementation(() => ({ exists: true, list: () => files }) as unknown as Directory);

  reconcileSavedJournalPhotos(42, new Set([retained]));

  expect(files[0]?.delete).not.toHaveBeenCalled();
  expect(files[1]?.delete).toHaveBeenCalledTimes(1);
  expect(files[2]?.delete).not.toHaveBeenCalled();
});
