import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getMe } from '../../../lib/api';
import { DevLoginForm } from './DevLoginForm';
import { LoginForm } from './LoginForm';

export const dynamic = 'force-dynamic';

// Same order as dev.to. Only Google has a real href; the others are just for the look.
const providers = [
  { name: 'Apple', icon: '/icon-apple.svg' },
  { name: 'Facebook', icon: '/icon-facebook.svg' },
  { name: 'GitHub', icon: '/icon-github.svg' },
  { name: 'Google', icon: '/icon-google.svg', href: '/api/auth/google' },
  { name: 'MLH', icon: '/icon-mlh.svg' },
  { name: 'Twitter (X)', icon: '/icon-x.svg' },
  { name: 'Email', icon: '/icon-email.svg' }, // sign-up page only: the log-in page has the email form instead
];

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// dev.to has ONE page for both: /enter = log in, /enter?state=new-user = sign up. Ours: /login and /login?state=new-user.
export default async function LoginPage({ searchParams }: Props) {
  if (await getMe()) redirect('/'); // already logged in? go home
  const signUp = (await searchParams).state === 'new-user';
  const shown = signUp ? providers : providers.filter((p) => p.name !== 'Email');

  return (
    <section className="registration-section">
      <div className="registration">
        <Link href="/">
          <img className="registration-logo" src="/devto-logo.webp" alt="DEV Community" width={60} height={48} />
        </Link>
        <h1 className="registration-title">Join the DEV Community</h1>
        <p className="registration-description">
          DEV Community is a community of 4,283,522 amazing developers
        </p>

        <div className="registration-providers">
          {/* .map() turns each item of the array into one button */}
          {shown.map((p) => (
            // a normal link, NOT fetch: the whole browser tab must go to Google
            <a key={p.name} href={p.href ?? '#'} className="registration-button">
              <img src={p.icon} alt="" width={24} height={24} />
              <span>
                {signUp ? 'Sign up' : 'Continue'} with {p.name}
              </span>
            </a>
          ))}
        </div>

        {signUp ? (
          <>
            <p className="registration-terms">
              By signing up, you are agreeing to our <a href="#">privacy policy</a>, <a href="#">terms of use</a> and{' '}
              <a href="#">code of conduct</a>.
            </p>
            <hr className="registration-divider" />
            <p className="registration-login">
              Already have an account? <Link href="/login">Log in</Link>.
            </p>
          </>
        ) : (
          <>
            {/* Forem registrations/_registration_form: div.registration__hr-container, the "OR" sits on the line */}
            <div className="registration-hr-container">
              <hr className="registration-divider" />
              <div className="registration-hr-label">OR</div>
            </div>
            <LoginForm />
            <p className="registration-terms">
              By signing in, you are agreeing to our <a href="#">privacy policy</a>, <a href="#">terms of use</a> and{' '}
              <a href="#">code of conduct</a>.
            </p>
            <hr className="registration-divider" />
            <p className="registration-login">
              New to DEV Community? <Link href="/login?state=new-user">Create account</Link>.
            </p>
          </>
        )}

        {/* test accounts: also on Railway (the API refuses Google and admin accounts) */}
        <DevLoginForm />
      </div>
    </section>
  );
}
