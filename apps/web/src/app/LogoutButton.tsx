'use client';

import { useMutation } from '@tanstack/react-query';
import { browserApi } from '../lib/browserApi';

export function LogoutButton() {
  const logout = useMutation({
    mutationFn: () => browserApi.auth.logout({ body: {} }),
    onSuccess: () => {
      window.location.href = '/'; // full reload so the header re-reads the cookie
    },
  });

      return (
    <button className="crayons-btn crayons-btn--l" onClick={() => logout.mutate()} disabled={logout.isPending}>
      Yes, sign out
    </button>
  );

}