const pendingPhotoOperations = new Map<number, Promise<void>>();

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
