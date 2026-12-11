import * as ImagePicker from 'expo-image-picker';

import { pickJournalPhoto } from '../src/features/journal/photoPicker';

jest.mock('expo-image-picker', () => ({
  getCameraPermissionsAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
}));

function cameraPermission(granted: boolean, canAskAgain: boolean): ImagePicker.PermissionResponse {
  return {
    granted, canAskAgain, expires: 'never',
    status: granted ? 'granted' : 'denied',
  } as ImagePicker.PermissionResponse;
}

const photo = { uri: 'file:///cache/picked.jpg', width: 2400, height: 1800 };
const imageResult = { canceled: false as const, assets: [{ ...photo, type: 'image' as const }] };

afterEach(() => {
  jest.resetAllMocks();
});

test('uses the image-only system gallery and never requests full library permissions', async () => {
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValueOnce(imageResult);

  await expect(pickJournalPhoto('gallery')).resolves.toEqual({ status: 'selected', photo });
  expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalledWith(expect.objectContaining({
    mediaTypes: ['images'], exif: false, base64: false, allowsMultipleSelection: false,
  }));
  expect(ImagePicker.requestMediaLibraryPermissionsAsync).not.toHaveBeenCalled();
  expect(ImagePicker.getCameraPermissionsAsync).not.toHaveBeenCalled();
});

test('asks for camera permission only when needed and cancels without a selected photo', async () => {
  jest.mocked(ImagePicker.getCameraPermissionsAsync).mockResolvedValueOnce(cameraPermission(false, true));
  jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValueOnce(cameraPermission(true, true));
  jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValueOnce({ canceled: true, assets: null });

  await expect(pickJournalPhoto('camera')).resolves.toEqual({ status: 'cancelled' });
  expect(ImagePicker.requestCameraPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(ImagePicker.launchCameraAsync).toHaveBeenCalledWith(expect.objectContaining({ mediaTypes: ['images'] }));
});

test('offers Settings after permanent camera denial without asking again or opening the camera', async () => {
  jest.mocked(ImagePicker.getCameraPermissionsAsync).mockResolvedValueOnce(cameraPermission(false, false));
  await expect(pickJournalPhoto('camera')).resolves.toMatchObject({
    status: 'error', issue: { offerSettings: true },
  });
  expect(ImagePicker.requestCameraPermissionsAsync).not.toHaveBeenCalled();
  expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
});

test('handles a denied request, an unavailable camera, and a later valid capture', async () => {
  jest.mocked(ImagePicker.getCameraPermissionsAsync)
    .mockResolvedValueOnce(cameraPermission(false, true))
    .mockResolvedValue(cameraPermission(true, true));
  jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValueOnce(cameraPermission(false, true));
  jest.mocked(ImagePicker.launchCameraAsync)
    .mockRejectedValueOnce(new Error('No camera activity'))
    .mockResolvedValueOnce(imageResult);

  await expect(pickJournalPhoto('camera')).resolves.toMatchObject({ status: 'error', issue: { offerSettings: false } });
  expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
  await expect(pickJournalPhoto('camera')).resolves.toMatchObject({
    status: 'error', issue: { message: expect.stringContaining('camera is available') },
  });
  await expect(pickJournalPhoto('camera')).resolves.toEqual({ status: 'selected', photo });
});

test('does not hand a canceled gallery selection or an unexpected video to storage', async () => {
  jest.mocked(ImagePicker.launchImageLibraryAsync)
    .mockResolvedValueOnce({ canceled: true, assets: null })
    .mockResolvedValueOnce({ canceled: false, assets: [{ ...photo, type: 'video' }] });

  await expect(pickJournalPhoto('gallery')).resolves.toEqual({ status: 'cancelled' });
  await expect(pickJournalPhoto('gallery')).resolves.toMatchObject({ status: 'error' });
});
