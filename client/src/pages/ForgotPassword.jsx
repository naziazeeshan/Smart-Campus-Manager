import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import AuthLayout from '../components/AuthLayout.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setMsg('');
    try { setMsg((await api.post('/auth/forgot', { email })).message); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout title="Forgot password?" subtitle="Enter your email and we will send you a reset link" footer={<Link to="/login">Back to sign in</Link>}>
      <form onSubmit={submit}>
        {error && <div className="alert alert-error">{error}</div>}
        {msg && <div className="alert alert-info">{msg}</div>}
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <button className="btn btn-primary btn-block btn-lg" disabled={busy}>{busy ? 'Sending...' : 'Send reset link'}</button>
      </form>
    </AuthLayout>
  );
}
