import { useMemo, useState } from 'react';
import { useMockData } from '@/hooks/useMockData';

const ORDER_STATUS_BADGE = {
  READY: { label: 'Sẵn sàng', cls: 'badge-info' },
  PLANNED: { label: 'Đã lên kế hoạch', cls: 'badge-warning' },
  IN_TRANSIT: { label: 'Đang giao', cls: 'badge-info' },
  DELIVERED: { label: 'Hoàn thành', cls: 'badge-success' },
  FAILED: { label: 'Thất bại', cls: 'badge-danger' },
};

export default function ManagerOrdersPage() {
  const { orders, updateOrderStatus } = useMockData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchQ =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.recipientName.toLowerCase().includes(q) ||
        o.deliveryAddress.toLowerCase().includes(q);
      const matchSt = statusFilter === 'ALL' || o.status === statusFilter;
      return matchQ && matchSt;
    });
  }, [orders, search, statusFilter]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Quản lý đơn hàng giao</h1>
        <p className="page-subtitle">
          Tìm kiếm, lọc và cập nhật trạng thái các đơn hàng từ khách hàng hoặc dữ liệu benchmark.
        </p>
      </div>

      <div className="table-toolbar">
        <div className="toolbar-filters">
          <input
            type="text"
            className="form-input"
            style={{ width: 260 }}
            placeholder="Tìm mã đơn, người nhận, địa chỉ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="READY">Sẵn sàng</option>
            <option value="PLANNED">Đã lên kế hoạch</option>
            <option value="IN_TRANSIT">Đang giao</option>
            <option value="DELIVERED">Hoàn thành</option>
            <option value="FAILED">Thất bại</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Nguồn</th>
              <th>Người nhận & Địa chỉ</th>
              <th>Tọa độ</th>
              <th>Khối lượng</th>
              <th>Khung giờ</th>
              <th>Drone</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const st = ORDER_STATUS_BADGE[o.status] || ORDER_STATUS_BADGE.READY;
              return (
                <tr key={o.id}>
                  <td style={{ fontWeight: 600 }}>{o.id}</td>
                  <td>
                    <span className="badge badge-neutral">{o.source}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{o.recipientName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {o.deliveryAddress}
                    </div>
                  </td>
                  <td className="tabular-nums">
                    ({o.coordX}, {o.coordY})
                  </td>
                  <td className="tabular-nums">{o.weightKg} kg</td>
                  <td className="tabular-nums">
                    {o.timeWindowStart} – {o.timeWindowEnd}
                  </td>
                  <td className="tabular-nums">{o.assignedDroneId || '—'}</td>
                  <td>
                    <select
                      className="form-input"
                      style={{ height: 32, fontSize: 12.5, padding: '0 8px' }}
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                      aria-label={`Trạng thái ${o.id}`}
                    >
                      <option value="READY">{st.label === 'Sẵn sàng' ? 'Sẵn sàng' : 'Sẵn sàng'}</option>
                      <option value="PLANNED">Đã lên kế hoạch</option>
                      <option value="IN_TRANSIT">Đang giao</option>
                      <option value="DELIVERED">Hoàn thành</option>
                      <option value="FAILED">Thất bại</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
