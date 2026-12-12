import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { useAppDispatch } from '../../app/hooks';
import { ErrorState, LoadingState } from '../../shared/components/FeedbackStates';
import { Screen } from '../../shared/components/Screen';
import { AuthServiceError } from './authService';
import { sessionExpired, sessionRestored } from './authSlice';
import { restoreSavedSession } from './restoreSession';
import { BrandMark } from '../../shared/components/BrandMark';
import { ScreenHeader } from '../../shared/components/ScreenHeader';
import { SessionStorageError } from './sessionStorage';

type BootstrapState = { status: 'loading' | 'ready' } | { status: 'error'; message: string };

export function SessionBootstrap({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const [state, setState] = useState<BootstrapState>({ status: 'loading' });
  const pending = useRef<ReturnType<typeof restoreSavedSession> | null>(null);

  useEffect(() => {
    if (state.status !== 'loading') {
      return;
    }

    let active = true;
    const request = pending.current ??= restoreSavedSession();
    void request.then((result) => {
      if (!active) {
        return;
      }
      pending.current = null;
      if (result.status === 'restored') {
        dispatch(sessionRestored(result.profile));
      } else if (result.status === 'expired') {
        dispatch(sessionExpired());
      }
      setState({ status: 'ready' });
    }, (error: unknown) => {
      if (!active) {
        return;
      }
      pending.current = null;
      const message = error instanceof AuthServiceError || error instanceof SessionStorageError
        ? error.message
        : 'Could not check your saved session.';
      setState({ status: 'error', message });
    });

    return () => { active = false; };
  }, [dispatch, state.status]);

  if (state.status === 'ready') {
    return <>{children}</>;
  }

  return (
    <Screen style={styles.screen}>
      {state.status === 'error' ? (
        <ErrorState
          title="Could not restore session"
          message={state.message}
          onRetry={() => setState({ status: 'loading' })}
        />
      ) : (
        <><BrandMark /><ScreenHeader title="TerraTrail" /><LoadingState label="Checking saved session…" /></>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ screen: { justifyContent: 'center', alignItems: 'center', gap: 12 } });
