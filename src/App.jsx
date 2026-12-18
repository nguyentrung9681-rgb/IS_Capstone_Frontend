import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import { AuthProvider } from '@/context/AuthContext';
import { MockDataProvider } from '@/context/MockDataContext';
import { useAuth } from '@/hooks/useAuth';
import AppLayout from '@/layouts/AppLayout';
import LoginPage from '@/pages/LoginPage';
import ProfilePage from '@/pages/ProfilePage';
import RegisterPage from '@/pages/RegisterPage';
import AdminConfigPage from '@/pages/admin/AdminConfigPage';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import CustomerDashboardPage from '@/pages/customer/CustomerDashboardPage';
import CustomerNewRequestPage from '@/pages/customer/CustomerNewRequestPage';
import CustomerRequestsPage from '@/pages/customer/CustomerRequestsPage';
import ManagerDashboardPage from '@/pages/manager/ManagerDashboardPage';
import ManagerDronesPage from '@/pages/manager/ManagerDronesPage';
import ManagerDssPage from '@/pages/manager/ManagerDssPage';
import ManagerImportPage from '@/pages/manager/ManagerImportPage';
import ManagerOrdersPage from '@/pages/manager/ManagerOrdersPage';
import ManagerRequestsPage from '@/pages/manager/ManagerRequestsPage';
import { getHomePathForRole } from '@/utils/roleUtils';

function RootRedirect() {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="auth-shell">
        <div className="card" style={{ padding: '24px 32px', color: 'var(--text-secondary)' }}>
          Đang kết nối máy chủ và khôi phục phiên đăng nhập...
        </div>
      </div>
    );
  }
  return <Navigate to={user ? getHomePathForRole(user.role) : '/login'} replace />;
}

function App() {
  return (
    <AuthProvider>
      <MockDataProvider>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route element={<AppLayout title="Quản trị hệ thống" />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/config" element={<AdminConfigPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['MANAGER']} />}>
            <Route element={<AppLayout title="Điều phối & DSS" />}>
              <Route path="/manager" element={<ManagerDashboardPage />} />
              <Route path="/manager/requests" element={<ManagerRequestsPage />} />
              <Route path="/manager/orders" element={<ManagerOrdersPage />} />
              <Route path="/manager/drones" element={<ManagerDronesPage />} />
              <Route path="/manager/import" element={<ManagerImportPage />} />
              <Route path="/manager/dss" element={<ManagerDssPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
            <Route element={<AppLayout title="Cổng Khách hàng" />}>
              <Route path="/customer" element={<CustomerDashboardPage />} />
              <Route path="/customer/new-request" element={<CustomerNewRequestPage />} />
              <Route path="/customer/requests" element={<CustomerRequestsPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'CUSTOMER']} />}>
            <Route element={<AppLayout title="Hồ sơ cá nhân" />}>
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </MockDataProvider>
    </AuthProvider>
  );
}

export default App;
