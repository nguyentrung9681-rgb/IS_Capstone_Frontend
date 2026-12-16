import { useState } from 'react';
import { useMockData } from '@/hooks/useMockData';

const STATUS_BADGE = {
  PENDING: { label: 'Chờ duyệt', cls: 'badge-warning' },
  APPROVED: { label: 'Đã duyệt', cls: 'badge-success' },
  REJECTED: { label: 'Từ chối', cls: 'badge-danger' },
  CANCELLED: { label: 'Khách đã hủy', cls: 'badge-neutral' },
};

export default function ManagerRequestsPage() {
  const { requests, systemConfig, approveRequest, rejectRequest } = useMockData();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [rejectModalReq, setRejectModalReq] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [feedback, setFeedback] = useState('');

  const maxWeight = systemConfig.rules.maxOrderWeightKg;

  const filtered = requests.filter(
    (r) => statusFilter === 'ALL' || r.status === statusFilter
  );

  const handleApprove = (req) => {
    approveRequest(req.id);
    setFeedback(`Đã duyệt yêu cầu ${req.id} và chuyển thành Đơn hàng sẵn sàng.`);
  };

  const handleRejectSubmit = (e) => {
    e.preventDefault();
    if (!rejectModalReq) return;
    rejectRequest(rejectModalReq.id, rejectReason);
    setFeedback(`Đã từ chối yêu cầu ${rejectModalReq.id} và gửi thông báo tới khách hàng.`);
    setRejectModalReq(null);
    setRejectReason('');
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Duyệt yêu cầu giao hàng</h1>
        <p className="page-subtitle">
          Kiểm tra hợp lệ (tải trọng tối đa {maxWeight} kg) trước khi duyệt hoặc từ chối yêu cầu từ khách hàng.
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
            <option value="REJECTED">Đã từ chối</option>
            <option value="CANCELLED">Khách đã hủy</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã YC</th>
              <th>Khách hàng</th>
              <th>Người nhận & Địa chỉ</th>
              <th>Khối lượng</th>
              <th>Khung giờ</th>
              <th>Kiểm tra quy tắc</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const st = STATUS_BADGE[r.status] || STATUS_BADGE.PENDING;
              const isOverweight = r.weightKg > maxWeight;
              return (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600 }}>{r.id}</td>
                  <td>{r.customerEmail}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{r.recipientName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {r.deliveryAddress}
                    </div>
                  </td>
                  <td className="tabular-nums">{r.weightKg} kg</td>
                  <td className="tabular-nums">
                    {r.timeWindowStart} – {r.timeWindowEnd}
                  </td>
                  <td>
                    {isOverweight ? (
                      <span className="badge badge-danger">Quá tải (&gt;{maxWeight} kg)</span>
                    ) : (
                      <span className="badge badge-success">Hợp lệ</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${st.cls}`}>{st.label}</span>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    {r.status === 'PENDING' ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-success-outline btn-sm"
                          style={{ marginRight: 8 }}
                          onClick={() => handleApprove(r)}
                        >
                          Duyệt
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => {
                            setRejectModalReq(r);
                            setRejectReason(
                              isOverweight
                                ? `Khối lượng ${r.weightKg} kg vượt quá giới hạn tối đa (${maxWeight} kg).`
                                : ''
                            );
                          }}
                        >
                          Từ chối
                        </button>
                      </>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Đã xử lý</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {rejectModalReq && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h2 className="modal-title">Từ chối yêu cầu {rejectModalReq.id}</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setRejectModalReq(null)}
              >
                Đóng
              </button>
            </div>
            <form onSubmit={handleRejectSubmit}>
              <div className="form-group">
                <label className="form-label">
                  Lý do từ chối <span className="form-required">*</span>
                </label>
                <textarea
                  rows={3}
                  className="form-input"
                  style={{ height: 'auto', padding: '10px 12px' }}
                  placeholder="Nhập lý do rõ ràng để khách hàng nắm được..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  required
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRejectModalReq(null)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn btn-danger-outline">
                  Xác nhận từ chối
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
