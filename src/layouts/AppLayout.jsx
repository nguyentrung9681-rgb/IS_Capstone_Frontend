import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useMockData } from '@/hooks/useMockData';
import { ROLE_BADGE_CLASS, ROLE_LABEL } from '@/utils/roleUtils';

const NAV_BY_ROLE = {
  ADMIN: [
    { label: 'Tổng quan hệ thống', to: '/admin', end: true },
    { label: 'Quản lý người dùng', to: '/admin/users' },
    { label: 'Cấu hình hệ thống', to: '/admin/config' },
  ],
  MANAGER: [
    { label: 'Tổng quan vận hành', to: '/manager', end: true },
    { label: 'Duyệt yêu cầu giao', to: '/manager/requests' },
    { label: 'Quản lý đơn hàng', to: '/manager/orders' },
    { label: 'Đội bay Drone', to: '/manager/drones' },
    { label: 'Import H1 / CSV', to: '/manager/import' },
    { label: 'Mô phỏng & DSS', to: '/manager/dss' },
  ],
  CUSTOMER: [
    { label: 'Tổng quan', to: '/customer', end: true },
    { label: 'Tạo yêu cầu giao hàng', to: '/customer/new-request' },
    { label: 'Lịch sử yêu cầu', to: '/customer/requests' },
  ],
};

export default function AppLayout({ title = 'Bảng điều khiển' }) {
  const { user, logout } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useMockData();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);

  const roleNavItems = NAV_BY_ROLE[user?.role] || [];
  const myNotifications = notifications.filter(
    (n) => n.recipientEmail === user?.email
  );
  const unreadCount = myNotifications.filter((n) => !n.isRead).length;

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="auth-brand-mark" style={{ width: 28, height: 28, fontSize: 13 }}>
            D
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.2 }}>DroneDSS</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {ROLE_LABEL[user?.role] || 'Hệ thống'}
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Chức năng chính</div>
          {roleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <NavLink
            to="/profile"
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span>Hồ sơ cá nhân</span>
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="nav-item"
            style={{
              background: 'transparent',
              border: 'none',
              width: '100%',
              textAlign: 'left',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">{title}</div>
          <div className="topbar-right">
            <div className="notif-wrap">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Thông báo"
              >
                Thông báo
                {unreadCount > 0 && <span className="notif-count">{unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="notif-dropdown">
                  <div
                    style={{
                      padding: '10px 14px',
                      borderBottom: '1px solid var(--border-default)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <strong style={{ fontSize: 13 }}>Thông báo ({myNotifications.length})</strong>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ height: 26, fontSize: 12 }}
                        onClick={() => markAllNotificationsRead(user?.email)}
                      >
                        Đánh dấu đã đọc
                      </button>
                    )}
                  </div>

                  {myNotifications.length === 0 ? (
                    <div style={{ padding: 16, fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
                      Chưa có thông báo mới.
                    </div>
                  ) : (
                    myNotifications.map((n) => (
                      <div
                        key={n.id}
                        className={`notif-item${n.isRead ? '' : ' unread'}`}
                        onClick={() => markNotificationRead(n.id)}
                      >
                        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>
                          {n.title}
                        </div>
                        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                          {n.message}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="user-chip">
              <span>{user?.fullName}</span>
              <span className={`badge ${ROLE_BADGE_CLASS[user?.role] || 'badge-neutral'}`}>
                {ROLE_LABEL[user?.role] || user?.role}
              </span>
            </div>
            <NavLink to="/profile" className="btn btn-secondary btn-sm">
              Hồ sơ
            </NavLink>
            <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm">
              Đăng xuất
            </button>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
