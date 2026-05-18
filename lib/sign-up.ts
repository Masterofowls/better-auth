import { authClient } from './auth-client';

type SignUpInput = {
  email: string;
  password: string;
  name: string;
  image?: string;
  callbackURL?: string;
};

export const signUpWithEmail = async ({
  email,
  password,
  name,
  image,
  callbackURL = '/dashboard',
}: SignUpInput) => {
  return authClient.signUp.email(
    {
      email,
      password,
      name,
      image,
      callbackURL,
    },
    {
      onRequest: () => {
        // Hook for loading state.
      },
      onSuccess: () => {
        // Hook for navigation or success UX.
      },
      onError: (ctx) => {
        console.error('Sign-up failed:', ctx.error.message);
      },
    },
  );
};
