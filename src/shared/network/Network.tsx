import NetInfo from '@react-native-community/netinfo';
import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { countriesApi } from '../../features/countries/countriesApi';
import { useAppDispatch } from '../../app/hooks';

type Connection = 'offline' | 'limited' | 'online';
const Network = createContext<Connection>('online');
export const useConnection = () => useContext(Network);
export function NetworkProvider({children}: PropsWithChildren) {
  const dispatch = useAppDispatch();
  const previous = useRef<Connection>('online');
  const [connection, set] = useState<Connection>('online');
  useEffect(() => NetInfo.addEventListener(state => {
    const next: Connection = state.isConnected === false || state.isInternetReachable === false ? 'offline'
      : state.type === 'cellular' || state.details?.isConnectionExpensive || (state.type === 'wifi' && typeof state.details.strength === 'number' && state.details.strength < 35) ? 'limited' : 'online';
    if (previous.current === 'offline' && next !== 'offline') {
      dispatch(countriesApi.util.invalidateTags(['Countries']));
    }
    previous.current = next;
    set(next);
  }), [dispatch]);
  return <Network.Provider value={connection}>{children}</Network.Provider>;
}
