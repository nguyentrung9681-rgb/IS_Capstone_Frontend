import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useMockData } from '@/hooks/useMockData';

const STATUS_BADGE = {
  PENDING: { label: 'Chờ duyệt', cls: 'badge-warning' },
  APPROVED: { label: 'Đã duyệt', cls: 'badge-success' },
  REJECTED: { label: 'Từ chối', cls: 'badge-danger' },
  CANCELLED: { label: 'Đã hủy', cls: 'badge-neutral' },
};

export default function CustomerRequestsPage() {
  const { user } = useAuth();
  const { requests, cancelDeliveryRequest } = useMockData();
  const location = useLocation();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedReq, setSelectedReq] = useState(null);
  const [feedback, setFeedback] = useState(location.state?.createdMessage || '');

  const myRequests = useMemo(() => {
    return requests.filter((r) => {
      if (r.customerEmail !== user?.email) return false;
      return statusFilter === 'ALL' || r.status === statusFilter;
    });
  }, [requests, user?.email, statusFilter]);

  const handleCancel = (req) => {
    if (!window.confirm(`Bạn muốn hủy yêu cầu ${req.id}?`)) return;
    cancelDeliveryRequest(req.id);
    setFeedback(`Đã hủy yêu cầu ${req.id}.`);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Lịch sử yêu cầu giao hàng</h1>
        <p className="page-subtitle">
          Theo dõi trạng thái xử lý, kết quả mô phỏng và hủy yêu cầu trước khi được duyệt.
        </p>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="table-toolbar">
        <div className="toolbar-filters">
          <select
            className="form-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING">Chờ duyệt</option>
            <option value="APPROVED">Đã duyệt</option>
            <option value="REJECTED">Bị từ chối</option>
            <option value="CANCELLED">Đã hủy</option>
          </select>
        </div>

        <Link to="/customer/new-request" className="btn btn-primary">
          + Tạo yêu cầu mới
        </Link>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã yêu cầu</th>
              <th>Người nhận</th>
              <th>Địa chỉ</th>
              <th>Loại hàng</th>
              <th>Khối lượng</th>
              <th>Khung giờ</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {myRequests.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                  Chưa có yêu cầu nào khớp bộ lọc.
                </td>
              </tr>
            ) : (
              myRequests.map((r) => {
                const st = STATUS_BADGE[r.status] || STATUS_BADGE.PENDING;
                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.id}</td>
                    <td>{r.recipientName}</td>
                    <td>{r.deliveryAddress}</td>
                    <td>{r.itemType}</td>
                    <td className="tabular-nums">{r.weightKg} kg</td>
                    <td className="tabular-nums">
                      {r.timeWindowStart} – {r.timeWindowEnd}
                    </td>
                    <td>
                      <span className={`badge ${st.cls}`}>{st.label}</span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ marginRight: r.status === 'PENDING' ? 8 : 0 }}
                        onClick={() => setSelectedReq(r)}
                      >
                        Chi tiết
                      </button>
                      {r.status === 'PENDING' && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => handleCancel(r)}
                        >
                          Hủy yêu cầu
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {selectedReq && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h2 className="modal-title">Chi tiết yêu cầu {selectedReq.id}</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedReq(null)}
              >
                Đóng
              </button>
            </div>

            <div style={{ display: 'grid', gap: 10, fontSize: 13.5 }}>
              <div>
                <strong>Người nhận:</strong> {selectedReq.recipientName} ({selectedReq.recipientPhone})
              </div>
              <div>
                <strong>Địa chỉ:</strong> {selectedReq.deliveryAddress} — Tọa độ ({selectedReq.coordX}, {selectedReq.coordY})
              </div>
              <div>
                <strong>Gói hàng:</strong> {selectedReq.itemType} · {selectedReq.weightKg} kg · {selectedReq.dimensionsCm} cm
              </div>
              <div>
                <strong>Khung giờ mong muốn:</strong> {selectedReq.timeWindowStart} – {selectedReq.timeWindowEnd}
              </div>

              {selectedReq.rejectionReason && (
                <div className="alert alert-error" style={{ marginBottom: 0 }}>
                  <strong>Lý do từ chối:</strong> {selectedReq.rejectionReason}
                </div>
              )}

              {selectedReq.simulationResult && (
                <div className="alert alert-info" style={{ marginBottom: 0 }}>
                  <div><strong>Kết quả mô phỏng & điều phối:</strong></div>
                  <div>Kế hoạch: {selectedReq.simulationResult.planCode}</div>
                  <div>Drone phụ trách: {selectedReq.simulationResult.assignedDrone}</div>
                  <div>Giờ giao dự kiến: {selectedReq.simulationResult.estimatedArrival}</div>
                  <div>Năng lượng ước tính: {selectedReq.simulationResult.estimatedEnergyWh} Wh</div>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSelectedReq(null)}
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
