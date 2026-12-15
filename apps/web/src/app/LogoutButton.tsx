'use client';

import { browserApi } from '../lib/browserApi';

export function LogoutButton() {
  async function logout() {
    await browserApi.auth.logout({ body: {} });
    window.location.href = '/'; // full reload so the header re-reads the cookie
  }
  return (
    <button className="btn" onClick={logout}>
      Log out
    </button>
  );
}