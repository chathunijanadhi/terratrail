import { store } from '../src/app/store';
import {
  selectAuthProfile,
  selectAuthStatus,
  sessionCleared,
  signInFailed,
  signInStarted,
  signInSucceeded,
} from '../src/features/auth/authSlice';

const profile = {
  id: 1,
  username: 'traveller',
  firstName: 'Demo',
  lastName: 'Traveller',
  email: 'traveller@example.com',
};

afterEach(() => {
  store.dispatch(sessionCleared());
});

test('tracks loading and stores only the allowed profile fields on success', () => {
  expect(selectAuthStatus(store.getState())).toBe('signed-out');
  const { payload: requestId } = store.dispatch(signInStarted());
  expect(selectAuthStatus(store.getState())).toBe('signing-in');
  expect(selectAuthProfile(store.getState())).toBeNull();

  const responseWithExtras = {
    ...profile,
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
    password: 'mock-password',
  };
  const action = signInSucceeded(requestId, responseWithExtras);
  expect(action.payload).toEqual({ requestId, profile });

  store.dispatch(action);
  expect(selectAuthStatus(store.getState())).toBe('signed-in');
  expect(store.getState().auth).toEqual({ status: 'signed-in', profile });
  expect(selectAuthProfile(store.getState())).toEqual(profile);
});

test('returns to signed out when the current sign-in attempt fails', () => {
  const { payload: requestId } = store.dispatch(signInStarted());
  store.dispatch(signInFailed(requestId));

  expect(selectAuthStatus(store.getState())).toBe('signed-out');
  expect(selectAuthProfile(store.getState())).toBeNull();
});

test('ignores both success and failure from an older attempt', () => {
  const { payload: olderRequest } = store.dispatch(signInStarted());
  const { payload: currentRequest } = store.dispatch(signInStarted());
  expect(olderRequest).not.toBe(currentRequest);

  store.dispatch(signInSucceeded(olderRequest, profile));
  store.dispatch(signInFailed(olderRequest));
  expect(store.getState().auth).toEqual({ status: 'signing-in', requestId: currentRequest });

  store.dispatch(signInSucceeded(currentRequest, profile));
  expect(selectAuthProfile(store.getState())).toEqual(profile);
});

test('clears an established profile and ignores completion after a session is cleared', () => {
  const { payload: previousRequest } = store.dispatch(signInStarted());
  store.dispatch(signInSucceeded(previousRequest, profile));
  store.dispatch(sessionCleared());
  expect(selectAuthProfile(store.getState())).toBeNull();

  const { payload: cancelledRequest } = store.dispatch(signInStarted());
  store.dispatch(sessionCleared());
  store.dispatch(signInSucceeded(cancelledRequest, profile));
  expect(store.getState().auth).toEqual({ status: 'signed-out' });
});
