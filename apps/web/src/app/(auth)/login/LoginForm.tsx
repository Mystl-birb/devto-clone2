'use client';

// dev.to's email + password form (Forem: form#new_user -> POST /users/sign_in).
// Decorative: we have no passwords (login = Google, or the dev-only box below), so submitting does nothing.
export function LoginForm() {
  return (
    <form className="login-form" onSubmit={(e) => e.preventDefault()}>
      <div className="login-field">
        <label htmlFor="user_email">Email</label>
        <input id="user_email" type="email" name="email" autoComplete="email" />
      </div>
      <div className="login-field">
        <label htmlFor="user_password">Password</label>
        <input id="user_password" type="password" name="password" autoComplete="current-password" />
      </div>
      <div className="login-remember">
        <div>
          {/* dev.to: ticked by default */}
          <input id="user_remember_me" type="checkbox" className="login-checkbox" defaultChecked />{' '}
          <label htmlFor="user_remember_me">Remember me</label>
        </div>
        <a href="#" onClick={(e) => e.preventDefault()}>
          Forgot password?
        </a>
      </div>
      <div className="login-actions">
        <button type="submit" className="login-submit">
          Log in
        </button>
      </div>
    </form>
  );
}
