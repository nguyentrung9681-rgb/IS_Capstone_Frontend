import { useState } from 'react';
import { useMockData } from '@/hooks/useMockData';

const SAMPLE_H1_CSV = `recipientName,deliveryAddress,coordX,coordY,weightKg,timeWindowStart,timeWindowEnd
H1-Node-01,Khu công nghệ cao Hòa Lạc,20,30,1.6,08:30,10:00
H1-Node-02,Đại học FPT Hà Nội,78,24,2.1,09:00,10:30
H1-Node-03,Thạch Hòa - Thạch Thất,68,75,1.3,09:30,11:30
H1-Node-04,Quốc Oai - Hà Nội,25,78,2.4,10:00,12:00`;

const SAMPLE_ERROR_CSV = `recipientName,deliveryAddress,coordX,coordY,weightKg,timeWindowStart,timeWindowEnd
Khách hợp lệ,12 Nguyễn Trãi,40,60,1.8,09:00,10:30
Khách quá tải,99 Giải Phóng,85,45,7.5,10:00,11:30
,Thiếu tên người nhận,120,30,1.2,11:00,12:00`;

export default function ManagerImportPage() {
  const { systemConfig, importOrdersBatch } = useMockData();
  const [sourceLabel, setSourceLabel] = useState('BENCHMARK_H1');
  const [parsedRows, setParsedRows] = useState([]);
  const [feedback, setFeedback] = useState('');

  const maxWeight = systemConfig.rules.maxOrderWeightKg;

  const parseCsvText = (text) => {
    setFeedback('');
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      setParsedRows([]);
      return;
    }

    const rows = lines.slice(1).map((line, index) => {
      const cols = line.split(',').map((c) => c.trim());
      const [
        recipientName = '',
        deliveryAddress = '',
        coordXRaw = '',
        coordYRaw = '',
        weightRaw = '',
        timeWindowStart = '09:00',
        timeWindowEnd = '11:00',
      ] = cols;

      const coordX = Number(coordXRaw);
      const coordY = Number(coordYRaw);
      const weightKg = Number(weightRaw);
      const errors = [];

      if (!recipientName) errors.push('Thiếu tên người nhận');
      if (!deliveryAddress) errors.push('Thiếu địa chỉ');
      if (Number.isNaN(coordX) || coordX < 0 || coordX > 100) errors.push('coordX phải từ 0–100');
      if (Number.isNaN(coordY) || coordY < 0 || coordY > 100) errors.push('coordY phải từ 0–100');
      if (Number.isNaN(weightKg) || weightKg <= 0) errors.push('Khối lượng không hợp lệ');
      else if (weightKg > maxWeight) errors.push(`Vượt tải tối đa (${maxWeight} kg)`);

      return {
        rowNumber: index + 2,
        recipientName,
        deliveryAddress,
        coordX,
        coordY,
        weightKg,
        timeWindowStart,
        timeWindowEnd,
        errors,
        isValid: errors.length === 0,
      };
    });

    setParsedRows(rows);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      parseCsvText(String(evt.target?.result || ''));
    };
    reader.readAsText(file);
  };

  const validRows = parsedRows.filter((r) => r.isValid);
  const invalidCount = parsedRows.length - validRows.length;

  const handleConfirmImport = () => {
    if (validRows.length === 0) return;
    const count = importOrdersBatch(validRows, sourceLabel);
    setFeedback(`Đã import thành công ${count} đơn hàng hợp lệ vào danh sách Đơn hàng.`);
    setParsedRows([]);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Import dữ liệu Benchmark (H1 / CSV)</h1>
        <p className="page-subtitle">
          Tải lên file CSV hoặc bộ dữ liệu H1 để kiểm tra hợp lệ trước khi đưa vào mô phỏng DSS.
        </p>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Chọn nguồn dữ liệu</h2>
            <p className="card-subtitle">
              Định dạng cột: <code>recipientName, deliveryAddress, coordX, coordY, weightKg, timeWindowStart, timeWindowEnd</code>
            </p>
          </div>
        </div>

        <div className="toolbar-filters" style={{ marginBottom: 14 }}>
          <select
            className="form-input"
            value={sourceLabel}
            onChange={(e) => setSourceLabel(e.target.value)}
          >
            <option value="BENCHMARK_H1">Benchmark H1 Instance</option>
            <option value="CSV_IMPORT">Tệp CSV tùy chỉnh</option>
          </select>

          <input
            type="file"
            accept=".csv,.txt"
            onChange={handleFileChange}
            className="form-input"
            style={{ paddingTop: 6 }}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSourceLabel('BENCHMARK_H1');
              parseCsvText(SAMPLE_H1_CSV);
            }}
          >
            Dùng bộ mẫu H1 (4 điểm hợp lệ)
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSourceLabel('CSV_IMPORT');
              parseCsvText(SAMPLE_ERROR_CSV);
            }}
          >
            Dùng CSV mẫu (có dòng lỗi để test validate)
          </button>
        </div>
      </div>

      {parsedRows.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Xem trước & Kết quả kiểm tra</h2>
              <p className="card-subtitle">
                Tổng {parsedRows.length} dòng ·{' '}
                <span style={{ color: 'var(--success-text)', fontWeight: 600 }}>
                  {validRows.length} hợp lệ
                </span>{' '}
                ·{' '}
                <span style={{ color: 'var(--danger-text)', fontWeight: 600 }}>
                  {invalidCount} lỗi
                </span>
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={validRows.length === 0}
              onClick={handleConfirmImport}
            >
              Import {validRows.length} dòng hợp lệ
            </button>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Dòng</th>
                  <th>Người nhận</th>
                  <th>Địa chỉ</th>
                  <th>Tọa độ</th>
                  <th>Khối lượng</th>
                  <th>Khung giờ</th>
                  <th>Kiểm tra</th>
                </tr>
              </thead>
              <tbody>
                {parsedRows.map((row) => (
                  <tr key={row.rowNumber}>
                    <td className="tabular-nums">#{row.rowNumber}</td>
                    <td>{row.recipientName || '—'}</td>
                    <td>{row.deliveryAddress || '—'}</td>
                    <td className="tabular-nums">
                      ({Number.isNaN(row.coordX) ? '?' : row.coordX},{' '}
                      {Number.isNaN(row.coordY) ? '?' : row.coordY})
                    </td>
                    <td className="tabular-nums">
                      {Number.isNaN(row.weightKg) ? '?' : `${row.weightKg} kg`}
                    </td>
                    <td className="tabular-nums">
                      {row.timeWindowStart} – {row.timeWindowEnd}
                    </td>
                    <td>
                      {row.isValid ? (
                        <span className="badge badge-success">Hợp lệ</span>
                      ) : (
                        <span className="badge badge-danger">{row.errors.join('; ')}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
