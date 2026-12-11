let storedSession: string | null = null;

// A full reload creates a new module instance and starts a fresh browser session.
export const sessionStorageBackend = {
  read: async () => storedSession,
  write: async (value: string) => { storedSession = value; },
  clear: async () => { storedSession = null; },
};
