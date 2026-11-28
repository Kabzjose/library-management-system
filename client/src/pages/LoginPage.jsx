import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { mergeGuestListForUser } = useReadingList();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await fetch(`${API}/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to sign in.');
      localStorage.setItem('token', data.accessToken);
      if (data.user?.id != null) {
        localStorage.setItem('userId', String(data.user.id));
        mergeGuestListForUser(data.user.id);
      }
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="form-panel">
      <h1>Sign in</h1>
      <form onSubmit={handleSubmit}>
        <label className="field"><span>Email</span><input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="field"><span>Password</span><input type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p>New here? <Link to="/register">Create an account</Link></p>
    </section>
  );
}
