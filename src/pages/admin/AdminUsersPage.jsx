import { useMemo, useState } from 'react';
import { useMockData } from '@/hooks/useMockData';
import { ROLE_BADGE_CLASS, ROLE_LABEL } from '@/utils/roleUtils';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  role: 'CUSTOMER',
};

export default function AdminUsersPage() {
  const { users, createUser, updateUser, toggleUserStatus } = useMockData();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState('');

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchSearch =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
      const matchStatus = statusFilter === 'ALL' || u.status === statusFilter;
      return matchSearch && matchRole && matchStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setForm({
      fullName: u.fullName,
      email: u.email,
      phone: u.phone || '',
      address: u.address || '',
      role: u.role,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editingUser) {
      updateUser(editingUser.id, form);
      setFeedback(`Đã cập nhật thông tin tài khoản ${editingUser.email}.`);
    } else {
      createUser(form);
      setFeedback(`Đã tạo tài khoản mới cho ${form.email}.`);
    }
    setModalOpen(false);
  };

  const handleToggleLock = (u) => {
    const actionLabel = u.status === 'ACTIVE' ? 'khóa' : 'kích hoạt lại';
    if (!window.confirm(`Bạn có chắc muốn ${actionLabel} tài khoản ${u.email}?`)) {
      return;
    }
    toggleUserStatus(u.id);
    setFeedback(
      `Đã ${u.status === 'ACTIVE' ? 'khóa' : 'kích hoạt'} tài khoản ${u.email}.`
    );
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Quản lý người dùng & Phân quyền</h1>
        <p className="page-subtitle">
          Tạo, chỉnh sửa, khóa/kích hoạt tài khoản và quản lý vai trò (Customer, Manager, Admin).
        </p>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="table-toolbar">
        <div className="toolbar-filters">
          <input
            type="text"
            className="form-input"
            style={{ width: 240 }}
            placeholder="Tìm theo tên hoặc email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-input"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="ALL">Tất cả vai trò</option>
            <option value="ADMIN">Quản trị viên (Admin)</option>
            <option value="MANAGER">Quản lý vận hành (Manager)</option>
            <option value="CUSTOMER">Khách hàng (Customer)</option>
          </select>
          <select
            className="form-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="LOCKED">Đã khóa</option>
          </select>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + Tạo tài khoản mới
        </button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Họ và tên</th>
              <th>Email</th>
              <th>Số điện thoại</th>
              <th>Vai trò</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                  Không tìm thấy tài khoản nào phù hợp với bộ lọc.
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 500 }}>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td className="tabular-nums">{u.phone || '—'}</td>
                  <td>
                    <span className={`badge ${ROLE_BADGE_CLASS[u.role] || 'badge-neutral'}`}>
                      {ROLE_LABEL[u.role] || u.role}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        u.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'
                      }`}
                    >
                      {u.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ marginRight: 8 }}
                      onClick={() => openEditModal(u)}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        u.status === 'ACTIVE' ? 'btn-danger-outline' : 'btn-success-outline'
                      }`}
                      onClick={() => handleToggleLock(u)}
                    >
                      {u.status === 'ACTIVE' ? 'Khóa' : 'Kích hoạt'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h2 className="modal-title">
                {editingUser ? 'Chỉnh sửa tài khoản' : 'Tạo tài khoản mới'}
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setModalOpen(false)}
              >
                Đóng
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">
                  Họ và tên <span className="form-required">*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Email <span className="form-required">*</span>
                </label>
                <input
                  type="email"
                  className="form-input"
                  value={form.email}
                  disabled={Boolean(editingUser)}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Số điện thoại</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Vai trò <span className="form-required">*</span>
                  </label>
                  <select
                    className="form-input"
                    value={form.role}
                    onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                  >
                    <option value="CUSTOMER">Khách hàng (Customer)</option>
                    <option value="MANAGER">Quản lý vận hành (Manager)</option>
                    <option value="ADMIN">Quản trị viên (Admin)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Địa chỉ</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                />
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
                  {editingUser ? 'Lưu thay đổi' : 'Tạo tài khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
