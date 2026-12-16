import { useState } from 'react';
import { useMockData } from '@/hooks/useMockData';

const DRONE_STATUS = {
  AVAILABLE: { label: 'Sẵn sàng', cls: 'badge-success' },
  IN_FLIGHT: { label: 'Đang bay', cls: 'badge-info' },
  CHARGING: { label: 'Đang sạc', cls: 'badge-warning' },
  MAINTENANCE: { label: 'Bảo trì', cls: 'badge-danger' },
};

export default function ManagerDronesPage() {
  const { drones, updateDroneStatus, addDrone } = useMockData();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: '',
    name: '',
    maxPayloadKg: 5.0,
    flightSpeedMs: 14.0,
    batteryCapacityWh: 650,
  });

  const handleAdd = (e) => {
    e.preventDefault();
    addDrone(form);
    setModalOpen(false);
    setForm({
      id: '',
      name: '',
      maxPayloadKg: 5.0,
      flightSpeedMs: 14.0,
      batteryCapacityWh: 650,
    });
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Quản lý đội bay Drone</h1>
          <p className="page-subtitle">
            Theo dõi mức pin, thông số vận hành và cập nhật trạng thái sẵn sàng của từng Drone.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Thêm Drone mới
        </button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã Drone</th>
              <th>Tên thiết bị</th>
              <th>Tải tối đa</th>
              <th>Tốc độ bay</th>
              <th>Dung lượng pin</th>
              <th>Mức pin hiện tại</th>
              <th>Trạng thái sẵn sàng</th>
              <th>Đổi trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {drones.map((d) => {
              const st = DRONE_STATUS[d.status] || DRONE_STATUS.AVAILABLE;
              return (
                <tr key={d.id}>
                  <td style={{ fontWeight: 600 }}>{d.id}</td>
                  <td>{d.name}</td>
                  <td className="tabular-nums">{d.maxPayloadKg} kg</td>
                  <td className="tabular-nums">{d.flightSpeedMs} m/s</td>
                  <td className="tabular-nums">{d.batteryCapacityWh} Wh</td>
                  <td className="tabular-nums">{d.batteryPercent}%</td>
                  <td>
                    <span className={`badge ${st.cls}`}>{st.label}</span>
                  </td>
                  <td>
                    <select
                      className="form-input"
                      style={{ height: 32, fontSize: 12.5, padding: '0 8px' }}
                      value={d.status}
                      onChange={(e) => updateDroneStatus(d.id, e.target.value)}
                    >
                      <option value="AVAILABLE">Sẵn sàng</option>
                      <option value="CHARGING">Đang sạc</option>
                      <option value="IN_FLIGHT">Đang bay</option>
                      <option value="MAINTENANCE">Bảo trì</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h2 className="modal-title">Thêm Drone vào đội bay</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setModalOpen(false)}
              >
                Đóng
              </button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Mã Drone</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="vd: DR-06"
                    value={form.id}
                    onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tên thiết bị</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="vd: Falcon-X3"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label">Tải tối đa (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={form.maxPayloadKg}
                    onChange={(e) => setForm((p) => ({ ...p, maxPayloadKg: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tốc độ (m/s)</label>
                  <input
                    type="number"
                    step="0.5"
                    className="form-input"
                    value={form.flightSpeedMs}
                    onChange={(e) => setForm((p) => ({ ...p, flightSpeedMs: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Pin (Wh)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.batteryCapacityWh}
                    onChange={(e) => setForm((p) => ({ ...p, batteryCapacityWh: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  Thêm Drone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
