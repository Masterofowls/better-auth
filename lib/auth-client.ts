import { createAuthClient } from "better-auth/react";
import { twoFactorClient, usernameClient, genericOAuthClient } from "better-auth/client/plugins";
import { passkeyClient } from "@better-auth/passkey/client";


export const authClient = createAuthClient({
  /** The base URL of the server (optional if you're using the same domain) */
  plugins: [
    twoFactorClient(),
    usernameClient(),
    passkeyClient(),
    genericOAuthClient(),
  ],
  baseURL: "http://localhost:3000",
});

export const { signIn, signUp, useSession } = createAuthClient();
