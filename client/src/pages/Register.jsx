import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import usePublicSettings from '../utils/usePublicSettings.js';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const pub = usePublicSettings();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;
  if (!pub.allowRegistration) {
    return (
      <AuthLayout title="Registration closed" subtitle="Student registration is currently closed." footer={<Link to="/login">Back to sign in</Link>}>
        <p className="muted">Please contact your institution's administrator to get an account.</p>
      </AuthLayout>
    );
  }
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Student registration"
      footer={<>Already have an account? <Link to="/login">Sign in</Link></>}
    >
      <form onSubmit={submit}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-group"><label>Full name</label><input required value={form.name} onChange={set('name')} placeholder="Your full name" /></div>
        <div className="form-group"><label>Email</label><input type="email" required value={form.email} onChange={set('email')} placeholder="you@example.com" /></div>
        <div className="form-group"><label>Password</label><input type="password" required minLength={8} value={form.password} onChange={set('password')} placeholder="At least 8 characters" /></div>
        <div className="form-group"><label>Confirm password</label><input type="password" required value={form.confirm} onChange={set('confirm')} placeholder="Repeat your password" /></div>
        <button className="btn btn-primary btn-block btn-lg" disabled={busy}>{busy ? 'Creating...' : 'Create Account'}</button>
      </form>
    </AuthLayout>
  );
}
