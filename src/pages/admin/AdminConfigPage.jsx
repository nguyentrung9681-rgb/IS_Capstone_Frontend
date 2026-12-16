import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useMockData } from '@/hooks/useMockData';

const TABS = [
  { id: 'drone', label: 'Drone & Pin' },
  { id: 'energy', label: 'Năng lượng & Thời tiết' },
  { id: 'rules', label: 'Trọng số & Quy tắc giao' },
  { id: 'depot', label: 'Depot mặc định' },
  { id: 'history', label: 'Lịch sử cấu hình' },
];

export default function AdminConfigPage() {
  const { user } = useAuth();
  const { systemConfig, configHistory, updateSystemConfigSection } = useMockData();
  const [searchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') || 'drone';
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === initialTab) ? initialTab : 'drone'
  );

  const [droneForm, setDroneForm] = useState(systemConfig.drone);
  const [batteryForm, setBatteryForm] = useState(systemConfig.battery);
  const [energyForm, setEnergyForm] = useState(systemConfig.energy);
  const [weatherForm, setWeatherForm] = useState(systemConfig.weather);
  const [weightsForm, setWeightsForm] = useState(systemConfig.weights);
  const [rulesForm, setRulesForm] = useState(systemConfig.rules);
  const [depotForm, setDepotForm] = useState(systemConfig.depot);

  const [statusMsg, setStatusMsg] = useState('');

  const saveSection = (key, label, values) => {
    const count = updateSystemConfigSection(key, label, values, user?.email);
    setStatusMsg(
      count > 0
        ? `Đã lưu ${label} (${count} thay đổi được ghi vào lịch sử).`
        : `Không có thay đổi nào ở mục ${label}.`
    );
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Cấu hình hệ thống & Tham số DSS</h1>
        <p className="page-subtitle">
          Thiết lập thông số kỹ thuật cho Drone, mô hình năng lượng, thời tiết, trọng số quyết định và Depot mặc định.
        </p>
      </div>

      {statusMsg && <div className="alert alert-success">{statusMsg}</div>}

      <div className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-btn${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => {
              setActiveTab(tab.id);
              setStatusMsg('');
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'drone' && (
        <div className="grid-2">
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              saveSection('drone', 'Thông số Drone', {
                maxPayloadKg: Number(droneForm.maxPayloadKg),
                flightSpeedMs: Number(droneForm.flightSpeedMs),
                batteryCapacityWh: Number(droneForm.batteryCapacityWh),
              });
            }}
          >
            <div className="card-header">
              <div>
                <h2 className="card-title">Thông số Drone mặc định</h2>
                <p className="card-subtitle">Áp dụng cho kiểm tra tải trọng và tốc độ bay</p>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Tải trọng tối đa (kg)</label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                className="form-input"
                value={droneForm.maxPayloadKg}
                onChange={(e) => setDroneForm((p) => ({ ...p, maxPayloadKg: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tốc độ bay trung bình (m/s)</label>
              <input
                type="number"
                step="0.5"
                min="1"
                className="form-input"
                value={droneForm.flightSpeedMs}
                onChange={(e) => setDroneForm((p) => ({ ...p, flightSpeedMs: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Dung lượng pin chuẩn (Wh)</label>
              <input
                type="number"
                step="10"
                min="100"
                className="form-input"
                value={droneForm.batteryCapacityWh}
                onChange={(e) => setDroneForm((p) => ({ ...p, batteryCapacityWh: e.target.value }))}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Lưu thông số Drone
            </button>
          </form>

          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              saveSection('battery', 'Pin & Dự trữ', {
                minReservePercent: Number(batteryForm.minReservePercent),
                criticalThresholdPercent: Number(batteryForm.criticalThresholdPercent),
                rechargeTimeMin: Number(batteryForm.rechargeTimeMin),
              });
            }}
          >
            <div className="card-header">
              <div>
                <h2 className="card-title">Ràng buộc Pin & Mức dự trữ</h2>
                <p className="card-subtitle">Ngưỡng an toàn để Drone quay về Depot</p>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Mức dự trữ năng lượng tối thiểu (%)</label>
              <input
                type="number"
                min="5"
                max="50"
                className="form-input"
                value={batteryForm.minReservePercent}
                onChange={(e) =>
                  setBatteryForm((p) => ({ ...p, minReservePercent: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Ngưỡng cảnh báo pin yếu (%)</label>
              <input
                type="number"
                min="5"
                max="30"
                className="form-input"
                value={batteryForm.criticalThresholdPercent}
                onChange={(e) =>
                  setBatteryForm((p) => ({ ...p, criticalThresholdPercent: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Thời gian sạc đầy trung bình (phút)</label>
              <input
                type="number"
                min="5"
                className="form-input"
                value={batteryForm.rechargeTimeMin}
                onChange={(e) =>
                  setBatteryForm((p) => ({ ...p, rechargeTimeMin: e.target.value }))
                }
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Lưu ràng buộc Pin
            </button>
          </form>
        </div>
      )}

      {activeTab === 'energy' && (
        <div className="grid-2">
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              saveSection('energy', 'Mô hình năng lượng', {
                basePowerW: Number(energyForm.basePowerW),
                payloadFactorWPerKg: Number(energyForm.payloadFactorWPerKg),
                headwindFactor: Number(energyForm.headwindFactor),
                hoverPowerW: Number(energyForm.hoverPowerW),
              });
            }}
          >
            <div className="card-header">
              <div>
                <h2 className="card-title">Mô hình tiêu hao năng lượng</h2>
                <p className="card-subtitle">Tham số tính công suất ước tính cho thuật toán</p>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Công suất bay cơ bản không tải (W)</label>
              <input
                type="number"
                className="form-input"
                value={energyForm.basePowerW}
                onChange={(e) => setEnergyForm((p) => ({ ...p, basePowerW: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Hệ số tăng công suất theo tải (W/kg)</label>
              <input
                type="number"
                className="form-input"
                value={energyForm.payloadFactorWPerKg}
                onChange={(e) =>
                  setEnergyForm((p) => ({ ...p, payloadFactorWPerKg: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Hệ số gió ngược (multiplier)</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                value={energyForm.headwindFactor}
                onChange={(e) => setEnergyForm((p) => ({ ...p, headwindFactor: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Công suất giữ thăng bằng khi giao (W)</label>
              <input
                type="number"
                className="form-input"
                value={energyForm.hoverPowerW}
                onChange={(e) => setEnergyForm((p) => ({ ...p, hoverPowerW: e.target.value }))}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Lưu mô hình năng lượng
            </button>
          </form>

          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              saveSection('weather', 'Điều kiện thời tiết', {
                condition: weatherForm.condition,
                windSpeedMs: Number(weatherForm.windSpeedMs),
                temperatureC: Number(weatherForm.temperatureC),
                rainPenaltyPercent: Number(weatherForm.rainPenaltyPercent),
              });
            }}
          >
            <div className="card-header">
              <div>
                <h2 className="card-title">Tham số thời tiết mô phỏng</h2>
                <p className="card-subtitle">Ảnh hưởng trực tiếp tới tốc độ và pin khi mô phỏng</p>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Trạng thái thời tiết</label>
              <select
                className="form-input"
                value={weatherForm.condition}
                onChange={(e) => setWeatherForm((p) => ({ ...p, condition: e.target.value }))}
              >
                <option value="CLEAR">Quang đãng (CLEAR)</option>
                <option value="WINDY">Gió mạnh (WINDY)</option>
                <option value="LIGHT_RAIN">Mưa nhẹ (LIGHT_RAIN)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tốc độ gió (m/s)</label>
              <input
                type="number"
                step="0.5"
                className="form-input"
                value={weatherForm.windSpeedMs}
                onChange={(e) => setWeatherForm((p) => ({ ...p, windSpeedMs: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Nhiệt độ môi trường (°C)</label>
              <input
                type="number"
                className="form-input"
                value={weatherForm.temperatureC}
                onChange={(e) => setWeatherForm((p) => ({ ...p, temperatureC: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Hệ số phạt tiêu hao khi mưa (%)</label>
              <input
                type="number"
                min="0"
                max="50"
                className="form-input"
                value={weatherForm.rainPenaltyPercent}
                onChange={(e) =>
                  setWeatherForm((p) => ({ ...p, rainPenaltyPercent: e.target.value }))
                }
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Lưu tham số thời tiết
            </button>
          </form>
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="grid-2">
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              saveSection('weights', 'Trọng số quyết định', {
                energyWeight: Number(weightsForm.energyWeight),
                onTimeWeight: Number(weightsForm.onTimeWeight),
                completionTimeWeight: Number(weightsForm.completionTimeWeight),
              });
            }}
          >
            <div className="card-header">
              <div>
                <h2 className="card-title">Trọng số đánh giá phương án (DSS)</h2>
                <p className="card-subtitle">Tổng 3 trọng số nên bằng 1.0</p>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Trọng số tiết kiệm năng lượng</label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="1"
                className="form-input"
                value={weightsForm.energyWeight}
                onChange={(e) => setWeightsForm((p) => ({ ...p, energyWeight: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Trọng số giao hàng đúng giờ</label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="1"
                className="form-input"
                value={weightsForm.onTimeWeight}
                onChange={(e) => setWeightsForm((p) => ({ ...p, onTimeWeight: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Trọng số tổng thời gian hoàn thành</label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="1"
                className="form-input"
                value={weightsForm.completionTimeWeight}
                onChange={(e) =>
                  setWeightsForm((p) => ({ ...p, completionTimeWeight: e.target.value }))
                }
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Lưu trọng số
            </button>
          </form>

          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              saveSection('rules', 'Quy tắc giao hàng', {
                maxOrderWeightKg: Number(rulesForm.maxOrderWeightKg),
                maxPackageLengthCm: Number(rulesForm.maxPackageLengthCm),
                defaultTimeWindowMin: Number(rulesForm.defaultTimeWindowMin),
              });
            }}
          >
            <div className="card-header">
              <div>
                <h2 className="card-title">Quy tắc nhận đơn & Giao hàng</h2>
                <p className="card-subtitle">Giới hạn hợp lệ khi duyệt yêu cầu từ khách hàng</p>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Khối lượng tối đa mỗi đơn (kg)</label>
              <input
                type="number"
                step="0.1"
                className="form-input"
                value={rulesForm.maxOrderWeightKg}
                onChange={(e) =>
                  setRulesForm((p) => ({ ...p, maxOrderWeightKg: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Kích thước cạnh tối đa (cm)</label>
              <input
                type="number"
                className="form-input"
                value={rulesForm.maxPackageLengthCm}
                onChange={(e) =>
                  setRulesForm((p) => ({ ...p, maxPackageLengthCm: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">Khung giờ giao mặc định (phút)</label>
              <input
                type="number"
                className="form-input"
                value={rulesForm.defaultTimeWindowMin}
                onChange={(e) =>
                  setRulesForm((p) => ({ ...p, defaultTimeWindowMin: e.target.value }))
                }
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Lưu quy tắc giao hàng
            </button>
          </form>
        </div>
      )}

      {activeTab === 'depot' && (
        <form
          className="card"
          style={{ maxWidth: 620 }}
          onSubmit={(e) => {
            e.preventDefault();
            saveSection('depot', 'Depot mặc định', {
              name: depotForm.name.trim(),
              address: depotForm.address.trim(),
              coordX: Number(depotForm.coordX),
              coordY: Number(depotForm.coordY),
            });
          }}
        >
          <div className="card-header">
            <div>
              <h2 className="card-title">Trung tâm phân phối mặc định (Depot)</h2>
              <p className="card-subtitle">Điểm xuất phát và quay về của toàn bộ tuyến bay Drone</p>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Tên Depot</label>
            <input
              type="text"
              className="form-input"
              value={depotForm.name}
              onChange={(e) => setDepotForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Địa chỉ</label>
            <input
              type="text"
              className="form-input"
              value={depotForm.address}
              onChange={(e) => setDepotForm((p) => ({ ...p, address: e.target.value }))}
              required
            />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Tọa độ X (0 – 100)</label>
              <input
                type="number"
                min="0"
                max="100"
                className="form-input"
                value={depotForm.coordX}
                onChange={(e) => setDepotForm((p) => ({ ...p, coordX: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tọa độ Y (0 – 100)</label>
              <input
                type="number"
                min="0"
                max="100"
                className="form-input"
                value={depotForm.coordY}
                onChange={(e) => setDepotForm((p) => ({ ...p, coordY: e.target.value }))}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            Cập nhật Depot mặc định
          </button>
        </form>
      )}

      {activeTab === 'history' && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nhóm cấu hình</th>
                <th>Tham số</th>
                <th>Giá trị cũ</th>
                <th>Giá trị mới</th>
                <th>Người thay đổi</th>
                <th>Thời gian</th>
              </tr>
            </thead>
            <tbody>
              {configHistory.map((item) => (
                <tr key={item.id}>
                  <td>{item.section}</td>
                  <td>
                    <code>{item.configKey}</code>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{item.oldValue}</td>
                  <td style={{ fontWeight: 600 }}>{item.newValue}</td>
                  <td>{item.changedBy}</td>
                  <td className="tabular-nums">
                    {new Date(item.changedAt).toLocaleString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
