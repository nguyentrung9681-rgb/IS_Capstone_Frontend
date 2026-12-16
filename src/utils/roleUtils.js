export const ROLE_HOME_PATH = {
  ADMIN: '/admin',
  MANAGER: '/manager',
  CUSTOMER: '/customer',
};

export const ROLE_LABEL = {
  ADMIN: 'Quản trị viên',
  MANAGER: 'Quản lý vận hành',
  CUSTOMER: 'Khách hàng',
};

export const ROLE_BADGE_CLASS = {
  ADMIN: 'badge-danger',
  MANAGER: 'badge-info',
  CUSTOMER: 'badge-success',
};

export function getHomePathForRole(role) {
  return ROLE_HOME_PATH[role] || '/login';
}

export function extractErrorMessage(error, fallback = 'Đã xảy ra lỗi. Vui lòng thử lại.') {
  return error?.response?.data?.message || error?.message || fallback;
}
