import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { extractErrorMessage, getHomePathForRole } from '@/utils/roleUtils';

export default function RegisterPage() {
  const { user, isLoading, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isLoading && user) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        password: form.password,
      });
      navigate('/customer', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Không thể tạo tài khoản. Vui lòng kiểm tra lại thông tin.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-mark">D</div>
          <div>
            <div className="auth-brand-name">DroneDSS</div>
            <div className="auth-brand-sub">Cổng dịch vụ Khách hàng</div>
          </div>
        </div>

        <h1 className="auth-title">Đăng ký tài khoản</h1>
        <p className="auth-desc">
          Tạo tài khoản Khách hàng để gửi và theo dõi yêu cầu giao hàng bằng Drone.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-fullname">
              Họ và tên <span className="form-required">*</span>
            </label>
            <input
              id="reg-fullname"
              type="text"
              className="form-input"
              placeholder="Nguyễn Văn A"
              value={form.fullName}
              onChange={handleChange('fullName')}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Email <span className="form-required">*</span>
            </label>
            <input
              id="reg-email"
              type="email"
              className="form-input"
              placeholder="email@example.com"
              value={form.email}
              onChange={handleChange('email')}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-phone">
              Số điện thoại
            </label>
            <input
              id="reg-phone"
              type="tel"
              className="form-input"
              placeholder="0901 234 567"
              value={form.phone}
              onChange={handleChange('phone')}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-address">
              Địa chỉ giao hàng mặc định
            </label>
            <input
              id="reg-address"
              type="text"
              className="form-input"
              placeholder="Số nhà, đường, quận/huyện..."
              value={form.address}
              onChange={handleChange('address')}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">
              Mật khẩu <span className="form-required">*</span>
            </label>
            <input
              id="reg-password"
              type="password"
              className="form-input"
              placeholder="Tối thiểu 6 ký tự"
              value={form.password}
              onChange={handleChange('password')}
              minLength={6}
              required
              autoComplete="new-password"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm">
              Xác nhận mật khẩu <span className="form-required">*</span>
            </label>
            <input
              id="reg-confirm"
              type="password"
              className="form-input"
              placeholder="Nhập lại mật khẩu"
              value={form.confirmPassword}
              onChange={handleChange('confirmPassword')}
              minLength={6}
              required
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            {submitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
          </button>
        </form>

        <div className="auth-footer">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </div>
      </div>
    </div>
  );
}
