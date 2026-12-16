import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getMe } from '../../../lib/api';
import { DevLoginForm } from './DevLoginForm';

export const dynamic = 'force-dynamic';

// Same order as dev.to. Only Google has a real href; the others are just for the look.
const providers = [
  { name: 'Apple', icon: '/icon-apple.svg' },
  { name: 'Facebook', icon: '/icon-facebook.svg' },
  { name: 'GitHub', icon: '/icon-github.svg' },
  { name: 'Google', icon: '/icon-google.svg', href: '/api/auth/google' },
  { name: 'MLH', icon: '/icon-mlh.svg' },
  { name: 'Twitter (X)', icon: '/icon-x.svg' },
  { name: 'Email', icon: '/icon-email.svg' },
];

export default async function LoginPage() {
  if (await getMe()) redirect('/'); // already logged in? go home

  return (
    <section className="registration-section">
      <div className="registration">
        <img className="registration-logo" src="/devto-logo.webp" alt="DEV Community" width={60} height={48} />
        <h1 className="registration-title">Join the DEV Community</h1>
        <p className="registration-description">
          DEV Community is a community of 4,269,682 amazing developers
        </p>

        <div className="registration-providers">
          {/* .map() turns each item of the array into one button */}
          {providers.map((p) => (
            // a normal link, NOT fetch: the whole browser tab must go to Google
            <a key={p.name} href={p.href ?? '#'} className="registration-button">
              <img src={p.icon} alt="" width={24} height={24} />
              <span>Sign up with {p.name}</span>
            </a>
          ))}
        </div>

        <p className="registration-terms">
          By signing up, you are agreeing to our <a href="#">privacy policy</a>, <a href="#">terms of use</a> and{' '}
          <a href="#">code of conduct</a>.
        </p>

        <hr className="registration-divider" />

        <p className="registration-login">
          Already have an account? <Link href="/login">Log in</Link>.
        </p>

        {/* only on your own computer, never on the deployed site */}
        {process.env.NODE_ENV !== 'production' && <DevLoginForm />}
      </div>
    </section>
  );
}