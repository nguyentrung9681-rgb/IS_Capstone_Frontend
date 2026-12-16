import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useMockData } from '@/hooks/useMockData';

export default function CustomerNewRequestPage() {
  const { user } = useAuth();
  const { systemConfig, createDeliveryRequest } = useMockData();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    recipientName: '',
    recipientPhone: '',
    deliveryAddress: user?.address || '',
    coordX: 60,
    coordY: 40,
    itemType: 'Tài liệu / Bưu phẩm',
    weightKg: 1.5,
    dimensionsCm: '30 x 20 x 15',
    timeWindowStart: '09:00',
    timeWindowEnd: '11:00',
  });
  const [error, setError] = useState('');

  const maxWeight = systemConfig.rules.maxOrderWeightKg;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (Number(form.weightKg) <= 0) {
      setError('Khối lượng gói hàng phải lớn hơn 0 kg.');
      return;
    }
    if (form.timeWindowStart >= form.timeWindowEnd) {
      setError('Giờ kết thúc khung giao hàng phải sau giờ bắt đầu.');
      return;
    }

    createDeliveryRequest(user?.email || 'customer@dronedss.local', form);
    navigate('/customer/requests', {
      state: { createdMessage: 'Đã gửi yêu cầu giao hàng thành công. Quản lý sẽ sớm xét duyệt.' },
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Tạo yêu cầu giao hàng mới</h1>
        <p className="page-subtitle">
          Điền đầy đủ 3 phần thông tin bên dưới. Hệ thống hỗ trợ tải trọng tối đa{' '}
          <strong>{maxWeight} kg</strong> cho mỗi chuyến Drone.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {Number(form.weightKg) > maxWeight && (
        <div className="alert alert-info">
          Lưu ý: Khối lượng {form.weightKg} kg đang vượt ngưỡng quy định ({maxWeight} kg), yêu cầu có thể bị Quản lý từ chối khi xét duyệt.
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">1. Người nhận & Điểm giao</h2>
              <p className="card-subtitle">Thông tin liên hệ và tọa độ điểm hạ cánh</p>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Tên người nhận <span className="form-required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="vd: Nguyễn Văn B"
              value={form.recipientName}
              onChange={(e) => setForm((p) => ({ ...p, recipientName: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Số điện thoại người nhận <span className="form-required">*</span>
            </label>
            <input
              type="tel"
              className="form-input"
              placeholder="0912 345 678"
              value={form.recipientPhone}
              onChange={(e) => setForm((p) => ({ ...p, recipientPhone: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Địa chỉ giao hàng <span className="form-required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="Số nhà, đường, quận/huyện..."
              value={form.deliveryAddress}
              onChange={(e) => setForm((p) => ({ ...p, deliveryAddress: e.target.value }))}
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
                value={form.coordX}
                onChange={(e) => setForm((p) => ({ ...p, coordX: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tọa độ Y (0 – 100)</label>
              <input
                type="number"
                min="0"
                max="100"
                className="form-input"
                value={form.coordY}
                onChange={(e) => setForm((p) => ({ ...p, coordY: e.target.value }))}
                required
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">2. Thông tin gói hàng</h2>
                <p className="card-subtitle">Phân loại, khối lượng và kích thước</p>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Loại hàng hóa <span className="form-required">*</span>
              </label>
              <input
                type="text"
                className="form-input"
                value={form.itemType}
                onChange={(e) => setForm((p) => ({ ...p, itemType: e.target.value }))}
                required
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">
                  Khối lượng (kg) <span className="form-required">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  className="form-input"
                  value={form.weightKg}
                  onChange={(e) => setForm((p) => ({ ...p, weightKg: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Kích thước (D × R × C cm) <span className="form-required">*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="30 x 20 x 15"
                  value={form.dimensionsCm}
                  onChange={(e) => setForm((p) => ({ ...p, dimensionsCm: e.target.value }))}
                  required
                />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">3. Khung giờ giao mong muốn</h2>
                <p className="card-subtitle">Khoảng thời gian nhận hàng dự kiến</p>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Từ giờ</label>
                <input
                  type="time"
                  className="form-input"
                  value={form.timeWindowStart}
                  onChange={(e) => setForm((p) => ({ ...p, timeWindowStart: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Đến giờ</label>
                <input
                  type="time"
                  className="form-input"
                  value={form.timeWindowEnd}
                  onChange={(e) => setForm((p) => ({ ...p, timeWindowEnd: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/customer/requests')}
              >
                Hủy bỏ
              </button>
              <button type="submit" className="btn btn-primary">
                Gửi yêu cầu giao hàng
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
