import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import type { AuthProfile } from './authService';

type AuthState =
  | { status: 'signed-out'; expired?: true }
  | { status: 'signing-in'; requestId: string }
  | { status: 'signed-in'; profile: AuthProfile };

const signedOut = { status: 'signed-out' } as const;

// Copy the allowed profile fields before an action reaches Redux.
function profileFields({ id, username, firstName, lastName, email }: AuthProfile): AuthProfile {
  return { id, username, firstName, lastName, email };
}

const authSlice = createSlice({
  name: 'auth',
  initialState: (): AuthState => signedOut,
  reducers: {
    signInStarted: {
      prepare: () => ({ payload: nanoid() }),
      reducer: (state, action: PayloadAction<string>): AuthState | void => {
        if (state.status !== 'signed-in') {
          return { status: 'signing-in', requestId: action.payload };
        }
      },
    },
    signInSucceeded: {
      prepare: (requestId: string, profile: AuthProfile) => ({
        payload: { requestId, profile: profileFields(profile) },
      }),
      reducer: (
        state,
        { payload }: PayloadAction<{ requestId: string; profile: AuthProfile }>,
      ): AuthState | void => {
        if (state.status === 'signing-in' && state.requestId === payload.requestId) {
          return { status: 'signed-in', profile: payload.profile };
        }
      },
    },
    signInFailed: (state, action: PayloadAction<string>): AuthState | void => {
      if (state.status === 'signing-in' && state.requestId === action.payload) {
        return signedOut;
      }
    },
    sessionRestored: {
      prepare: (profile: AuthProfile) => ({ payload: profileFields(profile) }),
      reducer: (state, action: PayloadAction<AuthProfile>): AuthState | void => {
        if (state.status === 'signed-out') {
          return { status: 'signed-in', profile: action.payload };
        }
      },
    },
    sessionExpired: (state): AuthState | void => {
      if (state.status === 'signed-out') {
        return { status: 'signed-out', expired: true };
      }
    },
    sessionCleared: (): AuthState => signedOut,
  },
});

export const {
  signInStarted, signInSucceeded, signInFailed, sessionRestored, sessionExpired, sessionCleared,
} = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectAuthProfile = (state: RootState) =>
  state.auth.status === 'signed-in' ? state.auth.profile : null;
export const selectSessionExpired = (state: RootState) =>
  state.auth.status === 'signed-out' && state.auth.expired === true;
