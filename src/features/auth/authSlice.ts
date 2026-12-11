import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import type { AuthProfile } from './authService';

type AuthState =
  | { status: 'signed-out' }
  | { status: 'signing-in'; requestId: string }
  | { status: 'signed-in'; profile: AuthProfile };

const signedOut = { status: 'signed-out' } as const;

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
      // Copy the allowed profile fields before the action reaches Redux.
      prepare: (requestId: string, { id, username, firstName, lastName, email }: AuthProfile) => ({
        payload: { requestId, profile: { id, username, firstName, lastName, email } },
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
    sessionCleared: (): AuthState => signedOut,
  },
});

export const { signInStarted, signInSucceeded, signInFailed, sessionCleared } = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectAuthProfile = (state: RootState) =>
  state.auth.status === 'signed-in' ? state.auth.profile : null;
