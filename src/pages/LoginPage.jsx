import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import axiosClient from '@/api/axiosClient';
import { useAuth } from '@/hooks/useAuth';
import { extractErrorMessage, getHomePathForRole } from '@/utils/roleUtils';

const DEV_ACCOUNTS = [
  { label: 'Admin', email: 'admin@dronedss.local', password: 'Admin@123' },
  { label: 'Manager', email: 'manager@dronedss.local', password: 'Manager@123' },
  { label: 'Customer', email: 'customer@dronedss.local', password: 'Customer@123' },
];

export default function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Silently wake up Render backend while user is on the login page
  useEffect(() => {
    axiosClient.get('/health').catch(() => {});
  }, []);

  if (!isLoading && user) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await login({ email, password }, rememberMe);
      navigate(getHomePathForRole(loggedInUser.role), { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Email hoặc mật khẩu không đúng.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickFill = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-mark">D</div>
          <div>
            <div className="auth-brand-name">DroneDSS</div>
            <div className="auth-brand-sub">Điều phối giao hàng bằng Drone</div>
          </div>
        </div>

        <h1 className="auth-title">Đăng nhập</h1>
        <p className="auth-desc">
          Hệ thống tự động điều hướng theo vai trò của tài khoản (Admin, Manager hoặc Customer).
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Email <span className="form-required">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              placeholder="vd: manager@dronedss.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Mật khẩu <span className="form-required">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              color: 'var(--text-secondary)',
              marginBottom: 16,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Ghi nhớ đăng nhập trên trình duyệt này</span>
          </label>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        {import.meta.env.DEV && (
          <div className="quick-fill-box">
            <div className="quick-fill-title">Tài khoản mẫu (Dev):</div>
            <div className="quick-fill-actions">
              {DEV_ACCOUNTS.map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleQuickFill(acc)}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="auth-footer">
          Bạn là khách hàng mới?{' '}
          <Link to="/register">Đăng ký tài khoản</Link>
        </div>
      </div>
    </div>
  );
}
