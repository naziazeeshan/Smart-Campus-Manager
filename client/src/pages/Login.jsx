import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import siteConfig from '../siteConfig.js';
import usePublicSettings from '../utils/usePublicSettings.js';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pub = usePublicSettings();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const go = async (e, p) => {
    setBusy(true);
    setError('');
    try {
      await login(e, p);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => { e.preventDefault(); go(email, password); };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your dashboard"
      footer={pub.allowRegistration ? <>New student? <Link to="/register">Create an account</Link></> : <>Need an account? Contact your institution.</>}
    >
      <form onSubmit={submit}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
        </div>
        {pub.resetEnabled && <p className="forgot-row"><Link to="/forgot-password">Forgot password?</Link></p>}
        <button className="btn btn-primary btn-block btn-lg" disabled={busy}>{busy ? 'Signing in...' : 'Sign In'}</button>
      </form>

      {siteConfig.showDemoLogins && siteConfig.demoLogins.length > 0 && (
        <div className="demo-box">
          <p>Explore the live demo with one click</p>
          <div className="demo-btns">
            {siteConfig.demoLogins.map(({ label, email: e, password: p }) => (
              <button key={label} type="button" className="demo-btn" disabled={busy} onClick={() => go(e, p)}>
                <LogIn size={16} /> {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
