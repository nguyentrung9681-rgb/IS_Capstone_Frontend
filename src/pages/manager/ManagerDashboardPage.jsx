import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useMockData } from '@/hooks/useMockData';

export default function ManagerDashboardPage() {
  const { user } = useAuth();
  const { requests, orders, drones } = useMockData();

  const pendingRequests = requests.filter((r) => r.status === 'PENDING').length;
  const readyOrders = orders.filter((o) => o.status === 'READY').length;
  const plannedOrders = orders.filter((o) => o.status === 'PLANNED').length;
  const availableDrones = drones.filter((d) => d.status === 'AVAILABLE').length;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Tổng quan vận hành (Manager)</h1>
          <p className="page-subtitle">
            Xin chào {user?.fullName}. Duyệt yêu cầu, quản lý đội bay và chạy mô phỏng DSS tại đây.
          </p>
        </div>
        <Link to="/manager/dss" className="btn btn-primary">
          Mở không gian mô phỏng DSS
        </Link>
      </div>

      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="kpi-card">
          <div className="kpi-label">Yêu cầu chờ duyệt</div>
          <div className="kpi-value tabular-nums">{pendingRequests}</div>
          <div className="kpi-note">
            <Link to="/manager/requests">Xem hàng đợi duyệt →</Link>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Đơn hàng sẵn sàng</div>
          <div className="kpi-value tabular-nums">{readyOrders}</div>
          <div className="kpi-note">{plannedOrders} đơn đã lập kế hoạch</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Drone sẵn sàng bay</div>
          <div className="kpi-value tabular-nums">
            {availableDrones}/{drones.length}
          </div>
          <div className="kpi-note">
            <Link to="/manager/drones">Quản lý đội bay →</Link>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Thuật toán DSS</div>
          <div className="kpi-value" style={{ fontSize: 16 }}>
            NN vs Energy-Aware
          </div>
          <div className="kpi-note">
            <Link to="/manager/dss">So sánh phương án →</Link>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Lối tắt nghiệp vụ</h2>
            <p className="card-subtitle">Các bước điều phối chính theo thứ tự</p>
          </div>
        </div>
        <div className="grid-3">
          <div>
            <p style={{ margin: '0 0 6px', fontWeight: 600 }}>1. Duyệt yêu cầu & Import H1/CSV</p>
            <p style={{ margin: '0 0 10px', color: 'var(--text-secondary)', fontSize: 13 }}>
              Xác thực yêu cầu khách hàng hoặc nạp bộ dữ liệu benchmark H1 / CSV.
            </p>
            <Link to="/manager/import" className="btn btn-secondary btn-sm">
              Import dữ liệu
            </Link>
          </div>
          <div>
            <p style={{ margin: '0 0 6px', fontWeight: 600 }}>2. Kiểm tra đội bay & Đơn hàng</p>
            <p style={{ margin: '0 0 10px', color: 'var(--text-secondary)', fontSize: 13 }}>
              Đảm bảo Drone ở trạng thái sẵn sàng và kiểm tra khung giờ các đơn hàng.
            </p>
            <Link to="/manager/orders" className="btn btn-secondary btn-sm">
              Quản lý đơn hàng
            </Link>
          </div>
          <div>
            <p style={{ margin: '0 0 6px', fontWeight: 600 }}>3. Mô phỏng & Chọn phương án</p>
            <p style={{ margin: '0 0 10px', color: 'var(--text-secondary)', fontSize: 13 }}>
              Chạy Nearest Neighbor và Energy-Aware Heuristic, xem bản đồ tuyến bay và xuất báo cáo.
            </p>
            <Link to="/manager/dss" className="btn btn-primary btn-sm">
              Chạy DSS ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
