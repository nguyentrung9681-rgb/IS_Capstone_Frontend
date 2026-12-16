import { useMemo, useState } from 'react';
import { useMockData } from '@/hooks/useMockData';
import { simulateComparison } from '@/utils/dssSimulator';

export default function ManagerDssPage() {
  const { systemConfig, drones, orders, applyDssPlan } = useMockData();

  const availableDrones = useMemo(
    () => drones.filter((d) => d.status === 'AVAILABLE'),
    [drones]
  );
  const candidateOrders = useMemo(
    () => orders.filter((o) => o.status === 'READY' || o.status === 'PLANNED'),
    [orders]
  );

  const [selectedDroneIds, setSelectedDroneIds] = useState(() =>
    availableDrones.map((d) => d.id)
  );
  const [selectedOrderIds, setSelectedOrderIds] = useState(() =>
    candidateOrders.map((o) => o.id)
  );
  const [weatherCond, setWeatherCond] = useState(systemConfig.weather.condition);

  const [simResult, setSimResult] = useState(null);
  const [activePlanKey, setActivePlanKey] = useState('ENERGY_AWARE');
  const [selectedStop, setSelectedStop] = useState(null);
  const [feedback, setFeedback] = useState('');

  const toggleItem = (id, list, setList) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleRunSimulation = () => {
    setFeedback('');
    setSelectedStop(null);
    const chosenDrones = availableDrones.filter((d) => selectedDroneIds.includes(d.id));
    const chosenOrders = candidateOrders.filter((o) => selectedOrderIds.includes(o.id));

    if (chosenDrones.length === 0 || chosenOrders.length === 0) {
      setFeedback('Vui lòng chọn ít nhất 1 Drone sẵn sàng và 1 Đơn hàng để mô phỏng.');
      return;
    }

    const result = simulateComparison(
      systemConfig.depot,
      chosenDrones,
      chosenOrders,
      systemConfig,
      { ...systemConfig.weather, condition: weatherCond }
    );
    setSimResult(result);
    setActivePlanKey(
      result.eaPlan.dssScore >= result.nnPlan.dssScore ? 'ENERGY_AWARE' : 'NEAREST_NEIGHBOR'
    );
  };

  const activePlan = simResult
    ? activePlanKey === 'ENERGY_AWARE'
      ? simResult.eaPlan
      : simResult.nnPlan
    : null;

  const handleSelectPlan = (plan) => {
    applyDssPlan(plan);
    setFeedback(
      `Đã áp dụng phương án "${plan.label}" (Điểm DSS: ${plan.dssScore}). Trạng thái đơn hàng đã cập nhật thành Đã lên kế hoạch.`
    );
  };

  const handleExportCsv = () => {
    if (!simResult) return;
    const { nnPlan, eaPlan } = simResult;
    const rows = [
      ['Metric', nnPlan.label, eaPlan.label],
      ['Served Orders', `${nnPlan.servedOrders}/${nnPlan.totalOrders}`, `${eaPlan.servedOrders}/${eaPlan.totalOrders}`],
      ['Total Energy (Wh)', nnPlan.totalEnergyWh, eaPlan.totalEnergyWh],
      ['Completion Time (min)', nnPlan.completionTimeMin, eaPlan.completionTimeMin],
      ['On-Time Rate (%)', `${nnPlan.onTimeRate}%`, `${eaPlan.onTimeRate}%`],
      ['DSS Score', nnPlan.dssScore, eaPlan.dssScore],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dss-comparison-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Không gian mô phỏng & Hỗ trợ quyết định (DSS)</h1>
        <p className="page-subtitle">
          Cấu hình kịch bản, chạy so sánh Nearest Neighbor vs Energy-Aware Heuristic và trực quan hóa tuyến bay.
        </p>
      </div>

      {feedback && <div className="alert alert-info">{feedback}</div>}

      {/* Step 1: Scenario Configuration */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">1. Cấu hình kịch bản giao hàng</h2>
            <p className="card-subtitle">
              Depot: <strong>{systemConfig.depot.name}</strong> ({systemConfig.depot.coordX}, {systemConfig.depot.coordY})
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <select
              className="form-input"
              style={{ height: 36 }}
              value={weatherCond}
              onChange={(e) => setWeatherCond(e.target.value)}
              aria-label="Điều kiện thời tiết"
            >
              <option value="CLEAR">Thời tiết: Quang đãng</option>
              <option value="WINDY">Thời tiết: Gió mạnh (+12% năng lượng)</option>
              <option value="LIGHT_RAIN">Thời tiết: Mưa nhẹ (+18% năng lượng)</option>
            </select>
            <button type="button" className="btn btn-primary" onClick={handleRunSimulation}>
              Chạy mô phỏng & So sánh
            </button>
          </div>
        </div>

        <div className="grid-2">
          <div>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>
              Chọn Drone tham gia ({selectedDroneIds.length}/{availableDrones.length})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {availableDrones.map((d) => {
                const checked = selectedDroneIds.includes(d.id);
                return (
                  <label
                    key={d.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 10px',
                      border: `1px solid ${checked ? 'var(--primary)' : 'var(--border-default)'}`,
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: checked ? 'var(--primary-soft)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      fontSize: 13,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(d.id, selectedDroneIds, setSelectedDroneIds)}
                    />
                    <span>
                      {d.id} ({d.maxPayloadKg}kg)
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>
              Chọn Đơn hàng ({selectedOrderIds.length}/{candidateOrders.length})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {candidateOrders.map((o) => {
                const checked = selectedOrderIds.includes(o.id);
                return (
                  <label
                    key={o.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 10px',
                      border: `1px solid ${checked ? 'var(--primary)' : 'var(--border-default)'}`,
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: checked ? 'var(--primary-soft)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      fontSize: 13,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(o.id, selectedOrderIds, setSelectedOrderIds)}
                    />
                    <span>
                      {o.id} ({o.weightKg}kg)
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Step 2 & 3: Comparison & Visualization */}
      {simResult && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">2. So sánh phương án (Nearest Neighbor vs Energy-Aware)</h2>
                <p className="card-subtitle">
                  Đánh giá hiệu quả năng lượng, thời gian hoàn thành, tỷ lệ đúng giờ và ràng buộc vận hành
                </p>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCsv}>
                Xuất báo cáo CSV
              </button>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tiêu chí đánh giá</th>
                    <th>{simResult.nnPlan.label}</th>
                    <th>{simResult.eaPlan.label}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Đơn hàng phục vụ thành công</td>
                    <td className="tabular-nums">
                      {simResult.nnPlan.servedOrders} / {simResult.nnPlan.totalOrders}
                    </td>
                    <td className="tabular-nums" style={{ fontWeight: 600 }}>
                      {simResult.eaPlan.servedOrders} / {simResult.eaPlan.totalOrders}
                    </td>
                  </tr>
                  <tr>
                    <td>Tổng năng lượng tiêu thụ ước tính</td>
                    <td className="tabular-nums">{simResult.nnPlan.totalEnergyWh} Wh</td>
                    <td className="tabular-nums" style={{ fontWeight: 600, color: 'var(--success-text)' }}>
                      {simResult.eaPlan.totalEnergyWh} Wh
                    </td>
                  </tr>
                  <tr>
                    <td>Thời gian hoàn thành tối đa</td>
                    <td className="tabular-nums">{simResult.nnPlan.completionTimeMin} phút</td>
                    <td className="tabular-nums">{simResult.eaPlan.completionTimeMin} phút</td>
                  </tr>
                  <tr>
                    <td>Tỷ lệ giao đúng khung giờ</td>
                    <td className="tabular-nums">{simResult.nnPlan.onTimeRate}%</td>
                    <td className="tabular-nums" style={{ fontWeight: 600 }}>
                      {simResult.eaPlan.onTimeRate}%
                    </td>
                  </tr>
                  <tr>
                    <td>Kiểm tra ràng buộc (Tải, Pin, Dự trữ)</td>
                    <td>
                      <span
                        className={`badge ${
                          simResult.nnPlan.constraints.payloadOk &&
                          simResult.nnPlan.constraints.reserveOk
                            ? 'badge-success'
                            : 'badge-warning'
                        }`}
                      >
                        {simResult.nnPlan.constraints.reserveOk
                          ? 'Đạt tất cả'
                          : 'Cảnh báo dự trữ pin'}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          simResult.eaPlan.constraints.payloadOk &&
                          simResult.eaPlan.constraints.reserveOk
                            ? 'badge-success'
                            : 'badge-warning'
                        }`}
                      >
                        {simResult.eaPlan.constraints.reserveOk
                          ? 'Đạt tất cả'
                          : 'Cảnh báo dự trữ pin'}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td>Điểm tổng hợp DSS</td>
                    <td className="tabular-nums" style={{ fontWeight: 600 }}>
                      {simResult.nnPlan.dssScore}
                    </td>
                    <td className="tabular-nums" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {simResult.eaPlan.dssScore} (Khuyên dùng)
                    </td>
                  </tr>
                  <tr>
                    <td>Hành động</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleSelectPlan(simResult.nnPlan)}
                      >
                        Chọn phương án Baseline
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleSelectPlan(simResult.eaPlan)}
                      >
                        Chọn phương án Energy-Aware
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Route Visualization */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">3. Trực quan hóa tuyến bay</h2>
                <p className="card-subtitle">
                  Nhấn vào từng điểm giao trên bản đồ để xem thứ tự chặng bay và năng lượng ước tính
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${
                    activePlanKey === 'NEAREST_NEIGHBOR' ? 'btn-primary' : 'btn-secondary'
                  }`}
                  onClick={() => {
                    setActivePlanKey('NEAREST_NEIGHBOR');
                    setSelectedStop(null);
                  }}
                >
                  Xem Nearest Neighbor
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${
                    activePlanKey === 'ENERGY_AWARE' ? 'btn-primary' : 'btn-secondary'
                  }`}
                  onClick={() => {
                    setActivePlanKey('ENERGY_AWARE');
                    setSelectedStop(null);
                  }}
                >
                  Xem Energy-Aware
                </button>
              </div>
            </div>

            <div className="grid-2">
              <div className="route-canvas-wrap">
                <svg viewBox="0 0 500 360" style={{ width: '100%', height: 'auto', display: 'block' }}>
                  {/* Subtle coordinate grid */}
                  {[100, 200, 300, 400].map((x) => (
                    <line key={`gx-${x}`} x1={x} y1={0} x2={x} y2={360} stroke="#e5e7eb" strokeWidth="1" />
                  ))}
                  {[90, 180, 270].map((y) => (
                    <line key={`gy-${y}`} x1={0} y1={y} x2={500} y2={y} stroke="#e5e7eb" strokeWidth="1" />
                  ))}

                  {/* Routes per Drone */}
                  {activePlan?.routes.map((route) => {
                    const depotX = systemConfig.depot.coordX * 5;
                    const depotY = systemConfig.depot.coordY * 3.6;
                    const points = [
                      `${depotX},${depotY}`,
                      ...route.stops.map((s) => `${s.coordX * 5},${s.coordY * 3.6}`),
                      `${depotX},${depotY}`,
                    ].join(' ');

                    return (
                      <g key={route.droneId}>
                        <polyline
                          fill="none"
                          stroke={route.color}
                          strokeWidth="2.2"
                          strokeDasharray="5 3"
                          points={points}
                        />
                        {route.stops.map((stop, idx) => {
                          const cx = stop.coordX * 5;
                          const cy = stop.coordY * 3.6;
                          return (
                            <g
                              key={stop.orderId}
                              style={{ cursor: 'pointer' }}
                              onClick={() =>
                                setSelectedStop({ ...stop, droneId: route.droneId, sequence: idx + 1 })
                              }
                            >
                              <circle cx={cx} cy={cy} r="10" fill={route.color} />
                              <text
                                x={cx}
                                y={cy + 3.5}
                                textAnchor="middle"
                                fill="#ffffff"
                                fontSize="10"
                                fontWeight="700"
                              >
                                {idx + 1}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}

                  {/* Depot Marker */}
                  <rect
                    x={systemConfig.depot.coordX * 5 - 11}
                    y={systemConfig.depot.coordY * 3.6 - 11}
                    width="22"
                    height="22"
                    rx="4"
                    fill="#111827"
                  />
                  <text
                    x={systemConfig.depot.coordX * 5}
                    y={systemConfig.depot.coordY * 3.6 + 4}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight="700"
                  >
                    D0
                  </text>
                </svg>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>
                  Chi tiết phân bổ từng Drone ({activePlan?.label})
                </div>
                {activePlan?.routes.map((route) => (
                  <div
                    key={route.droneId}
                    style={{
                      padding: 12,
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <strong style={{ color: route.color }}>
                        {route.droneId} ({route.droneName})
                      </strong>
                      <span className="tabular-nums" style={{ fontSize: 12.5 }}>
                        {route.totalLoadKg} kg · {route.routeEnergyWh} Wh · Pin còn {route.remainingBatteryPct}%
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      Lộ trình: Depot →{' '}
                      {route.stops.map((s) => `${s.orderId} (${s.eta})`).join(' → ')} → Depot
                    </div>
                  </div>
                ))}

                {selectedStop && (
                  <div className="alert alert-info" style={{ marginBottom: 0 }}>
                    <div>
                      <strong>
                        Điểm #{selectedStop.sequence} · {selectedStop.orderId} ({selectedStop.droneId})
                      </strong>
                    </div>
                    <div>Người nhận: {selectedStop.recipientName}</div>
                    <div>
                      Khối lượng: {selectedStop.weightKg} kg · Quãng đường chặng: {selectedStop.legDistanceM} m · Tiêu hao: {selectedStop.legEnergyWh} Wh
                    </div>
                    <div>Dự kiến đến: {selectedStop.eta}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
