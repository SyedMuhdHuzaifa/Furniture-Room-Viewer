import { useState } from 'react';
import { accountRequest } from './account';

export default function LoginSignup({ onAuth }) {
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      const session = await accountRequest(signup ? '/signup' : '/login', {
        method: 'POST',
        body: JSON.stringify(fields)
      });
      onAuth(session.user);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="store-account">
      <h1>{signup ? 'Create an account' : 'Sign in'}</h1>
      <form onSubmit={submit}>
        {signup && <label>Name<input name="name" autoComplete="name" required maxLength={255} /></label>}
        <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
        <label>Password<input type="password" name="password" autoComplete={signup ? 'new-password' : 'current-password'} required minLength={signup ? 12 : undefined} /></label>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button>
      </form>
      <button type="button" onClick={() => { setSignup(!signup); setError(''); }}>
        {signup ? 'I already have an account' : 'Create an account'}
      </button>
    </section>
  );
}
