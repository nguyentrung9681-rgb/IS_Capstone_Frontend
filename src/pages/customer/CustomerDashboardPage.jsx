import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useMockData } from '@/hooks/useMockData';

const STATUS_BADGE = {
  PENDING: { label: 'Chờ duyệt', cls: 'badge-warning' },
  APPROVED: { label: 'Đã duyệt', cls: 'badge-success' },
  REJECTED: { label: 'Từ chối', cls: 'badge-danger' },
  CANCELLED: { label: 'Đã hủy', cls: 'badge-neutral' },
};

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const { requests, notifications } = useMockData();

  const myRequests = requests.filter((r) => r.customerEmail === user?.email);
  const pendingCount = myRequests.filter((r) => r.status === 'PENDING').length;
  const approvedCount = myRequests.filter((r) => r.status === 'APPROVED').length;
  const unreadNotifs = notifications.filter(
    (n) => n.recipientEmail === user?.email && !n.isRead
  ).length;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Tổng quan Khách hàng</h1>
          <p className="page-subtitle">
            Xin chào {user?.fullName}. Gửi yêu cầu giao hàng mới và theo dõi kết quả xử lý tại đây.
          </p>
        </div>
        <Link to="/customer/new-request" className="btn btn-primary">
          + Tạo yêu cầu giao hàng
        </Link>
      </div>

      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="kpi-card">
          <div className="kpi-label">Tổng yêu cầu đã gửi</div>
          <div className="kpi-value tabular-nums">{myRequests.length}</div>
          <div className="kpi-note">Tất cả trạng thái</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Đang chờ duyệt</div>
          <div className="kpi-value tabular-nums">{pendingCount}</div>
          <div className="kpi-note">Có thể hủy trước khi duyệt</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Đã duyệt</div>
          <div className="kpi-value tabular-nums">{approvedCount}</div>
          <div className="kpi-note">Sẵn sàng / đã lên tuyến bay</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Thông báo chưa đọc</div>
          <div className="kpi-value tabular-nums">{unreadNotifs}</div>
          <div className="kpi-note">Xem ở biểu tượng chuông phía trên</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Yêu cầu gần đây</h2>
            <p className="card-subtitle">Các yêu cầu giao hàng bạn vừa gửi</p>
          </div>
          <Link to="/customer/requests" className="btn btn-secondary btn-sm">
            Xem tất cả
          </Link>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã yêu cầu</th>
                <th>Người nhận</th>
                <th>Địa chỉ giao</th>
                <th>Khối lượng</th>
                <th>Khung giờ</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {myRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    Bạn chưa có yêu cầu nào. Nhấn <strong>+ Tạo yêu cầu giao hàng</strong> để bắt đầu.
                  </td>
                </tr>
              ) : (
                myRequests.slice(0, 5).map((r) => {
                  const st = STATUS_BADGE[r.status] || STATUS_BADGE.PENDING;
                  return (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.id}</td>
                      <td>{r.recipientName}</td>
                      <td>{r.deliveryAddress}</td>
                      <td className="tabular-nums">{r.weightKg} kg</td>
                      <td className="tabular-nums">
                        {r.timeWindowStart} – {r.timeWindowEnd}
                      </td>
                      <td>
                        <span className={`badge ${st.cls}`}>{st.label}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
