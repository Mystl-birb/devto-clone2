'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { browserApi } from '../../../lib/browserApi';

export function DevLoginForm() {
  const [email, setEmail] = useState(''); // what's typed in the box (form state, not server data)

  const login = useMutation({
    mutationFn: async (email: string) => {
      const res = await browserApi.auth.devLogin({ body: { email } });
      if (res.status === 403) throw new Error(res.body.message); // a Google or admin account
      if (res.status !== 200) throw new Error('Login failed');
    },
    onSuccess: () => {
      window.location.href = '/'; // full reload so the header re-reads the login cookie
    },
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault(); // stop the browser's default "reload the page" submit
    login.mutate(email);
  }

  return (
    <form className="login-dev" onSubmit={onSubmit}>
      <p className="login-or">OR (test accounts)</p>
      <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button className="btn btn-outline" disabled={login.isPending}>
        Dev login
      </button>
      {login.isError && <p className="login-error">{login.error.message}</p>}
    </form>
  );
}