import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export type PhotoSource = 'camera' | 'gallery';
export type PickedPhoto = Pick<ImagePicker.ImagePickerAsset, 'uri' | 'width' | 'height' | 'file'>;
export type PhotoPickIssue = { message: string; offerSettings?: boolean };

type PhotoPickResult =
  | { status: 'selected'; photo: PickedPhoto }
  | { status: 'cancelled' }
  | { status: 'error'; issue: PhotoPickIssue };

const imageOptions: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: false,
  allowsMultipleSelection: false,
  quality: 1,
  exif: false,
  base64: false,
};

function selection(result: ImagePicker.ImagePickerResult): PhotoPickResult {
  if (result.canceled) {
    return { status: 'cancelled' };
  }
  const asset = result.assets[0];
  const web = Platform.OS === 'web';
  if (web && asset?.uri.startsWith('blob:')) {
    URL.revokeObjectURL(asset.uri);
  }
  if (!asset || (asset.type && asset.type !== 'image') ||
      !(web ? asset.file : /^(file|content):\/\//.test(asset.uri)) ||
      !Number.isSafeInteger(asset.width) || asset.width < 1 ||
      !Number.isSafeInteger(asset.height) || asset.height < 1) {
    return { status: 'error', issue: { message: 'This image could not be opened. Choose another photo.' } };
  }
  const { uri, width, height } = asset;
  return { status: 'selected', photo: web ? { uri, width, height, file: asset.file } : { uri, width, height } };
}

export async function pickJournalPhoto(source: PhotoSource): Promise<PhotoPickResult> {
  if (source === 'gallery' || Platform.OS === 'web') {
    // The native image-only system picker grants access to the selected image.
    try {
      return selection(await ImagePicker.launchImageLibraryAsync(imageOptions));
    } catch {
      return { status: 'error', issue: { message: Platform.OS === 'web'
        ? 'Could not open the file picker. Try again.'
        : 'Could not open the photo library. Try again or use the camera.' } };
    }
  }

  try {
    let permission = await ImagePicker.getCameraPermissionsAsync();
    if (!permission.granted && permission.canAskAgain) {
      permission = await ImagePicker.requestCameraPermissionsAsync();
    }
    if (!permission.granted) {
      return {
        status: 'error',
        issue: {
          message: permission.canAskAgain
            ? 'Camera access is optional. Try again or choose a photo from your gallery.'
            : 'Camera access is off. Enable it in Settings or choose a photo from your gallery.',
          offerSettings: !permission.canAskAgain,
        },
      };
    }
    return selection(await ImagePicker.launchCameraAsync(imageOptions));
  } catch {
    return {
      status: 'error',
      issue: { message: 'Could not open the camera. Check that a camera is available or choose a gallery photo.' },
    };
  }
}
