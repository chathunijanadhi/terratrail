import { useEffect, useState } from 'react';

import { getSavedJournalPhotoUri } from './photoStorage';

export function useSavedJournalPhoto(ownerId?: number, filename?: string) {
  const [loaded, setLoaded] = useState<{ ownerId: number; filename: string; uri: string | null }>();

  useEffect(() => {
    if (!ownerId || !filename) return;
    let current = true;
    void Promise.resolve(getSavedJournalPhotoUri(ownerId, filename)).then((uri) => {
      if (current) setLoaded({ ownerId, filename, uri });
    });
    return () => { current = false; };
  }, [ownerId, filename]);

  return loaded && loaded.ownerId === ownerId && loaded.filename === filename ? loaded.uri : undefined;
}
