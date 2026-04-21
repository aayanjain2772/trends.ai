'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getBrowserSupabaseClient } from '../lib/supabase/browser';

export function AuthForm({ mode = 'login' }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const client = getBrowserSupabaseClient();
    if (!client) {
      setMessage('Supabase is not configured yet.');
      return;
    }

    setLoading(true);
    setMessage('');

    const action =
      mode === 'signup'
        ? client.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/onboarding` } })
        : client.auth.signInWithPassword({ email, password });

    const { error } = await action;
    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (mode === 'signup') {
      setMessage('Check your email to confirm your account, then continue to onboarding.');
      return;
    }

    router.push('/onboarding');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="surface" style={{ padding: 28, display: 'grid', gap: 16 }}>
      <div className="field">
        <label>Email</label>
        <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
      </div>
      <div className="field">
        <label>Password</label>
        <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required />
      </div>
      <button className="btn-primary" disabled={loading} type="submit">
        {loading ? 'Please wait...' : mode === 'signup' ? 'Create account' : 'Log in'}
      </button>
      {message ? <p className="muted">{message}</p> : null}
    </form>
  );
}
