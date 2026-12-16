import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileApi } from '@/api/profileApi';
import { useAuth } from '@/hooks/useAuth';
import {
  extractErrorMessage,
  ROLE_BADGE_CLASS,
  ROLE_LABEL,
} from '@/utils/roleUtils';

export default function ProfilePage() {
  const { user, updateLocalUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [profileStatus, setProfileStatus] = useState({ type: '', message: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwStatus, setPwStatus] = useState({ type: '', message: '' });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileStatus({ type: '', message: '' });
    setSavingProfile(true);
    try {
      const res = await profileApi.updateProfile(profileForm);
      if (res?.data) {
        updateLocalUser(res.data);
      }
      setProfileStatus({
        type: 'success',
        message: 'Đã lưu thông tin hồ sơ thành công.',
      });
    } catch (err) {
      setProfileStatus({
        type: 'error',
        message: extractErrorMessage(err, 'Không thể cập nhật hồ sơ.'),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwStatus({ type: '', message: '' });

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwStatus({ type: 'error', message: 'Mật khẩu mới xác nhận không khớp.' });
      return;
    }

    setSavingPw(true);
    try {
      await profileApi.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwStatus({
        type: 'success',
        message: 'Đổi mật khẩu thành công. Hệ thống sẽ chuyển về trang đăng nhập...',
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(async () => {
        await logout();
        navigate('/login', { replace: true });
      }, 1500);
    } catch (err) {
      setPwStatus({
        type: 'error',
        message: extractErrorMessage(err, 'Không thể đổi mật khẩu.'),
      });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Hồ sơ cá nhân</h1>
        <p className="page-subtitle">
          Xem thông tin tài khoản, cập nhật liên hệ và bảo mật mật khẩu của bạn.
        </p>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Thông tin tài khoản</h2>
              <p className="card-subtitle">Thông tin cơ bản dùng cho giao dịch và liên hệ</p>
            </div>
            <span className={`badge ${ROLE_BADGE_CLASS[user?.role] || 'badge-neutral'}`}>
              {ROLE_LABEL[user?.role] || user?.role}
            </span>
          </div>

          {profileStatus.message && (
            <div
              className={`alert ${
                profileStatus.type === 'success' ? 'alert-success' : 'alert-error'
              }`}
            >
              {profileStatus.message}
            </div>
          )}

          <form onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-email">
                Email đăng nhập
              </label>
              <input
                id="prof-email"
                type="email"
                className="form-input"
                value={user?.email || ''}
                disabled
              />
              <span className="form-hint">Email là định danh duy nhất và không thể tự thay đổi.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-fullname">
                Họ và tên <span className="form-required">*</span>
              </label>
              <input
                id="prof-fullname"
                type="text"
                className="form-input"
                value={profileForm.fullName}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, fullName: e.target.value }))
                }
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-phone">
                Số điện thoại
              </label>
              <input
                id="prof-phone"
                type="tel"
                className="form-input"
                placeholder="vd: 0901 234 567"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, phone: e.target.value }))
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-address">
                Địa chỉ
              </label>
              <input
                id="prof-address"
                type="text"
                className="form-input"
                placeholder="Nhập địa chỉ của bạn"
                value={profileForm.address}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, address: e.target.value }))
                }
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
              {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Đổi mật khẩu</h2>
              <p className="card-subtitle">
                Sau khi đổi mật khẩu, mọi phiên đăng nhập cũ sẽ bị đăng xuất để đảm bảo an toàn
              </p>
            </div>
          </div>

          {pwStatus.message && (
            <div
              className={`alert ${
                pwStatus.type === 'success' ? 'alert-success' : 'alert-error'
              }`}
            >
              {pwStatus.message}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="pw-current">
                Mật khẩu hiện tại <span className="form-required">*</span>
              </label>
              <input
                id="pw-current"
                type="password"
                className="form-input"
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                required
                autoComplete="current-password"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pw-new">
                Mật khẩu mới <span className="form-required">*</span>
              </label>
              <input
                id="pw-new"
                type="password"
                className="form-input"
                placeholder="Tối thiểu 6 ký tự"
                value={pwForm.newPassword}
                onChange={(e) =>
                  setPwForm((prev) => ({ ...prev, newPassword: e.target.value }))
                }
                minLength={6}
                required
                autoComplete="new-password"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pw-confirm">
                Xác nhận mật khẩu mới <span className="form-required">*</span>
              </label>
              <input
                id="pw-confirm"
                type="password"
                className="form-input"
                placeholder="Nhập lại mật khẩu mới"
                value={pwForm.confirmPassword}
                onChange={(e) =>
                  setPwForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                minLength={6}
                required
                autoComplete="new-password"
              />
            </div>

            <button type="submit" className="btn btn-secondary" disabled={savingPw}>
              {savingPw ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
