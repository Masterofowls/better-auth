import { FormEvent, useMemo, useState } from 'react';
import { authClient } from './auth-client';

type Status =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'success'; message: string }
  | { kind: 'error'; message: string };

type AuthMode = 'signin' | 'signup';

export const App = () => {
  const { data: session, isPending, error: sessionError } = authClient.useSession();
  const appCallbackURL = import.meta.env.VITE_APP_URL || 'http://localhost:3000';
  const passkeySupported =
    typeof window !== 'undefined' &&
    typeof window.PublicKeyCredential !== 'undefined';
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const emailDisabled = useMemo(() => {
    if (mode === 'signin') return !email || !password || isPending || status.kind === 'loading';
    return !email || !password || !name || isPending || status.kind === 'loading';
  }, [email, isPending, mode, name, password, status.kind]);

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setStatus({ kind: 'loading' });

    const result = await authClient.signIn.email({
      email,
      password,
    });

    if (result.error) {
      setStatus({ kind: 'error', message: result.error.message ?? 'Sign in failed' });
      return;
    }

    setStatus({ kind: 'success', message: 'Signed in successfully.' });
  };

  const handleSignUp = async (event: FormEvent) => {
    event.preventDefault();
    setStatus({ kind: 'loading' });

    const result = await authClient.signUp.email({
      email,
      password,
      name,
      callbackURL: appCallbackURL,
    });

    if (result.error) {
      setStatus({ kind: 'error', message: result.error.message ?? 'Sign up failed' });
      return;
    }

    setStatus({ kind: 'success', message: 'Account created. You are signed in.' });
  };

  const handleOAuthSignIn = async (provider: 'github' | 'google') => {
    setStatus({ kind: 'loading' });
    try {
      await authClient.signIn.social({
        provider,
        callbackURL: appCallbackURL,
      });
    } catch (error) {
      setStatus({
        kind: 'error',
        message: error instanceof Error ? error.message : 'OAuth sign-in failed',
      });
    }
  };

  const handleSignOut = async () => {
    setStatus({ kind: 'loading' });

    const result = await authClient.signOut();

    if (result.error) {
      setStatus({ kind: 'error', message: result.error.message ?? 'Sign out failed' });
      return;
    }

    setStatus({ kind: 'success', message: 'Signed out.' });
  };

  const handleCreatePasskey = async () => {
    setStatus({ kind: 'loading' });

    const result = await authClient.passkey.addPasskey({
      name: 'Default passkey',
      authenticatorAttachment: 'platform',
    });

    if (result.error) {
      setStatus({
        kind: 'error',
        message: result.error.message ?? 'Unable to create passkey',
      });
      return;
    }

    setStatus({ kind: 'success', message: 'Passkey created successfully.' });
  };

  const handlePasskeySignIn = async () => {
    setStatus({ kind: 'loading' });

    const result = await authClient.signIn.passkey();

    if (result.error) {
      setStatus({
        kind: 'error',
        message: result.error.message ?? 'Passkey sign-in failed',
      });
      return;
    }

    setStatus({ kind: 'success', message: 'Signed in with passkey.' });
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 16px',
    marginBottom: 12,
    border: '1px solid #ccc',
    borderRadius: 4,
    backgroundColor: '#fff',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 500,
  };

  const socialButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  };

  return (
    <main style={{ fontFamily: 'Segoe UI, sans-serif', margin: '2rem auto', maxWidth: 520 }}>
      <h1>Better Auth</h1>
      <p>Local auth server with email, OAuth, and passkey support.</p>

      {sessionError ? (
        <p style={{ color: '#b00020' }}>Session error: {sessionError.message}</p>
      ) : null}

      {session?.user ? (
        <section style={{ padding: '16px', border: '1px solid #e0e0e0', borderRadius: 4 }}>
          <p>
            Signed in as <strong>{session.user.email}</strong>
          </p>
          <p style={{ fontSize: 13, color: '#666' }}>Name: {session.user.name}</p>
          <button
            onClick={handleCreatePasskey}
            type='button'
            disabled={!passkeySupported || isPending || status.kind === 'loading'}
            style={{ ...buttonStyle, backgroundColor: '#e8f0fe' }}
          >
            Create passkey
          </button>
          <button
            onClick={handleSignOut}
            type='button'
            style={{ ...buttonStyle, backgroundColor: '#f5f5f5' }}
          >
            Sign out
          </button>
        </section>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            <button
              onClick={() => setMode('signin')}
              type='button'
              style={{
                flex: 1,
                padding: '8px 12px',
                border: mode === 'signin' ? '2px solid #000' : '1px solid #ccc',
                backgroundColor: mode === 'signin' ? '#f5f5f5' : '#fff',
                cursor: 'pointer',
                fontWeight: mode === 'signin' ? 600 : 400,
                borderRadius: 4,
              }}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('signup')}
              type='button'
              style={{
                flex: 1,
                padding: '8px 12px',
                border: mode === 'signup' ? '2px solid #000' : '1px solid #ccc',
                backgroundColor: mode === 'signup' ? '#f5f5f5' : '#fff',
                cursor: 'pointer',
                fontWeight: mode === 'signup' ? 600 : 400,
                borderRadius: 4,
              }}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={mode === 'signin' ? handleSignIn : handleSignUp}>
            {mode === 'signup' ? (
              <>
                <label htmlFor='name'>Name</label>
                <input
                  id='name'
                  type='text'
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  style={{ display: 'block', marginBottom: 12, width: '100%', padding: '8px', boxSizing: 'border-box' }}
                />
              </>
            ) : null}

            <label htmlFor='email'>Email</label>
            <input
              id='email'
              type='email'
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              style={{ display: 'block', marginBottom: 12, width: '100%', padding: '8px', boxSizing: 'border-box' }}
            />

            <label htmlFor='password'>Password</label>
            <input
              id='password'
              type='password'
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              style={{ display: 'block', marginBottom: 12, width: '100%', padding: '8px', boxSizing: 'border-box' }}
            />

            <button disabled={emailDisabled} type='submit' style={{ ...buttonStyle, backgroundColor: '#000', color: '#fff' }}>
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div style={{ margin: '20px 0', textAlign: 'center', fontSize: 12, color: '#999' }}>
            OR
          </div>

          <button
            onClick={() => handleOAuthSignIn('github')}
            type='button'
            disabled={isPending || status.kind === 'loading'}
            style={socialButtonStyle}
          >
            <span>🐙</span> Sign in with GitHub
          </button>
          <button
            onClick={() => handleOAuthSignIn('google')}
            type='button'
            disabled={isPending || status.kind === 'loading'}
            style={socialButtonStyle}
          >
            <span>🔍</span> Sign in with Google
          </button>
          <button
            onClick={handlePasskeySignIn}
            type='button'
            disabled={!passkeySupported || isPending || status.kind === 'loading'}
            style={{ ...buttonStyle, backgroundColor: '#e8f0fe', marginTop: 8 }}
          >
            Sign in with passkey
          </button>
        </>
      )}

      {status.kind === 'loading' ? <p style={{ marginTop: 16, textAlign: 'center', color: '#666' }}>Loading...</p> : null}
      {status.kind === 'success' ? <p style={{ marginTop: 16, color: '#0d652d', padding: '8px 12px', backgroundColor: '#e8f5e9', borderRadius: 4 }}>{status.message}</p> : null}
      {status.kind === 'error' ? <p style={{ marginTop: 16, color: '#b00020', padding: '8px 12px', backgroundColor: '#ffebee', borderRadius: 4 }}>{status.message}</p> : null}
    </main>
  );
};
