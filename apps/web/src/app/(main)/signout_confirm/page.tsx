import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getMe } from '../../../lib/api';
import { LogoutButton } from '../../LogoutButton';

// Forem users/signout_confirm.html.erb: "Sign Out" in the avatar menu asks first
export const metadata: Metadata = { title: 'Confirm Signout - DEV Community' };

export default async function SignoutConfirmPage() {
  const me = await getMe();
  if (!me) redirect('/login'); // Forem: authenticate_user! (logged out -> the login page)

  return (
    <div className="signout_confirm-wrapper">
      <h1>Are you sure you want to sign out?</h1>
      <LogoutButton />
    </div>
  );
}