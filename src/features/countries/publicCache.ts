import AsyncStorage from '@react-native-async-storage/async-storage';

const key = 'terratrail.public.countries.v1';
type Entry = {path: string; data: unknown};
let pending = Promise.resolve();
async function read(): Promise<Entry[]> {
  try {
    const entries: unknown = JSON.parse(await AsyncStorage.getItem(key) ?? '[]');
    return Array.isArray(entries) ? entries.filter(row => row && typeof row.path === 'string' && 'data' in row) : [];
  } catch { return []; }
}
export async function cachedResponse(path: string) {
  await pending;
  return (await read()).find(row => row.path === path)?.data;
}
export function rememberResponse(path: string, data: unknown) {
  pending = pending.then(async () => {
    const rows = [{path, data}, ...(await read()).filter(row => row.path !== path)];
    const list = rows.filter(row => row.path === '/countries');
    const details = rows.filter(row => row.path !== '/countries').slice(0, 20);
    await AsyncStorage.setItem(key, JSON.stringify([...list, ...details]));
  }).catch(() => {});
}
