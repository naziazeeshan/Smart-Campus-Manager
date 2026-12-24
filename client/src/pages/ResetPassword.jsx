import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import AuthLayout from '../components/AuthLayout.jsx';

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError('Passwords do not match'); return; }
    setBusy(true);
    try { setMsg((await api.post(`/auth/reset/${token}`, { password })).message); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a password with at least 8 characters" footer={<Link to="/login">Back to sign in</Link>}>
      {msg ? (
        <>
          <div className="alert alert-info">{msg}</div>
          <Link to="/login" className="btn btn-primary btn-block btn-lg">Go to sign in</Link>
        </>
      ) : (
        <form onSubmit={submit}>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-group"><label>New password</label><input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <div className="form-group"><label>Confirm password</label><input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
          <button className="btn btn-primary btn-block btn-lg" disabled={busy}>{busy ? 'Saving...' : 'Update password'}</button>
        </form>
      )}
    </AuthLayout>
  );
}
