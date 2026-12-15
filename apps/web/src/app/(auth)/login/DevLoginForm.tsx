'use client';

import { useState } from 'react';
import { browserApi } from '../../../lib/browserApi';

export function DevLoginForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); // stop the browser's default "reload the page" submit
    const res = await browserApi.auth.devLogin({ body: { email } });
    if (res.status === 200) window.location.href = '/';
    else setError('Login failed');
  }

  return (
    <form className="login-dev" onSubmit={onSubmit}>
      <p className="login-or">OR (dev only)</p>
      <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button className="btn btn-outline">Dev login</button>
      {error && <p className="login-error">{error}</p>}
    </form>
  );
}