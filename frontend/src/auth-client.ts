import { createAuthClient } from 'better-auth/react';
import {
  genericOAuthClient,
  twoFactorClient,
  usernameClient,
} from 'better-auth/client/plugins';
import { passkeyClient } from '@better-auth/passkey/client';

export const authClient = createAuthClient({
  baseURL: '',
  fetchOptions: {
    credentials: 'include',
  },
  plugins: [
    twoFactorClient(),
    usernameClient(),
    passkeyClient(),
    genericOAuthClient(),
  ],
});
