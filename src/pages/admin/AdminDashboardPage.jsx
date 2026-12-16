import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useMockData } from '@/hooks/useMockData';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { users, drones, systemConfig, configHistory } = useMockData();

  const activeUsers = users.filter((u) => u.status === 'ACTIVE').length;
  const lockedUsers = users.filter((u) => u.status === 'LOCKED').length;
  const availableDrones = drones.filter((d) => d.status === 'AVAILABLE').length;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Tổng quan hệ thống (Admin)</h1>
        <p className="page-subtitle">
          Xin chào {user?.fullName}. Theo dõi tài khoản, đội bay và cấu hình mô hình Drone DSS.
        </p>
      </div>

      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="kpi-card">
          <div className="kpi-label">Tổng tài khoản</div>
          <div className="kpi-value tabular-nums">{users.length}</div>
          <div className="kpi-note">
            {activeUsers} hoạt động · {lockedUsers} đang khóa
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Đội bay Drone</div>
          <div className="kpi-value tabular-nums">{drones.length}</div>
          <div className="kpi-note">{availableDrones} chiếc sẵn sàng bay</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Depot mặc định</div>
          <div className="kpi-value" style={{ fontSize: 16 }}>
            {systemConfig.depot.name}
          </div>
          <div className="kpi-note tabular-nums">
            Tọa độ ({systemConfig.depot.coordX}, {systemConfig.depot.coordY})
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Dự trữ pin tối thiểu</div>
          <div className="kpi-value tabular-nums">
            {systemConfig.battery.minReservePercent}%
          </div>
          <div className="kpi-note">
            Tải tối đa {systemConfig.drone.maxPayloadKg} kg · {systemConfig.weather.condition}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Quản lý người dùng & Phân quyền</h2>
              <p className="card-subtitle">Tạo, chỉnh sửa, khóa/mở khóa và phân quyền tài khoản</p>
            </div>
            <Link to="/admin/users" className="btn btn-primary btn-sm">
              Mở danh sách
            </Link>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Hiện có {users.filter((u) => u.role === 'ADMIN').length} Admin,{' '}
            {users.filter((u) => u.role === 'MANAGER').length} Manager và{' '}
            {users.filter((u) => u.role === 'CUSTOMER').length} Customer trong hệ thống.
          </p>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Cấu hình tham số DSS</h2>
              <p className="card-subtitle">Drone, năng lượng, thời tiết, trọng số, quy tắc & Depot</p>
            </div>
            <Link to="/admin/config" className="btn btn-secondary btn-sm">
              Cấu hình ngay
            </Link>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Mọi thay đổi tham số đều được tự động ghi nhận vào lịch sử cấu hình để phục vụ kiểm tra.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Thay đổi cấu hình gần đây</h2>
            <p className="card-subtitle">Nhật ký chỉnh sửa tham số hệ thống mới nhất</p>
          </div>
          <Link to="/admin/config?tab=history" className="btn btn-ghost btn-sm">
            Xem tất cả
          </Link>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nhóm</th>
                <th>Tham số</th>
                <th>Giá trị cũ</th>
                <th>Giá trị mới</th>
                <th>Người sửa</th>
                <th>Thời gian</th>
              </tr>
            </thead>
            <tbody>
              {configHistory.slice(0, 5).map((item) => (
                <tr key={item.id}>
                  <td>{item.section}</td>
                  <td>
                    <code>{item.configKey}</code>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{item.oldValue}</td>
                  <td style={{ fontWeight: 600 }}>{item.newValue}</td>
                  <td>{item.changedBy}</td>
                  <td className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {new Date(item.changedAt).toLocaleString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
