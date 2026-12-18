import axios from 'axios';

const STORAGE_KEY = 'dronedss_auth';

export function getStoredAuth() {
  try {
    const rawSession = sessionStorage.getItem(STORAGE_KEY);
    if (rawSession) return JSON.parse(rawSession);

    const rawLocal = localStorage.getItem(STORAGE_KEY);
    return rawLocal ? JSON.parse(rawLocal) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(authData, rememberMe) {
  if (!authData) {
    sessionStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  // Preserve existing storage choice during token refresh if rememberMe is omitted
  const useLocal =
    typeof rememberMe === 'boolean'
      ? rememberMe
      : Boolean(localStorage.getItem(STORAGE_KEY));

  if (useLocal) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
    sessionStorage.removeItem(STORAGE_KEY);
  } else {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function clearStoredAuth() {
  sessionStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(STORAGE_KEY);
}

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const axiosClient = axios.create({
  baseURL,
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

axiosClient.interceptors.request.use((config) => {
  const auth = getStoredAuth();
  if (auth?.accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${auth.accessToken}`;
  }
  return config;
});

let refreshPromise = null;

axiosClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    const isAuthEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/refresh');

    if (status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
      const auth = getStoredAuth();
      if (auth?.refreshToken) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post(
                `${baseURL}/auth/refresh`,
                { refreshToken: auth.refreshToken },
                {
                  timeout: 45000,
                  headers: { 'Content-Type': 'application/json' },
                  withCredentials: true,
                }
              )
              .then((res) => {
                const payload = res.data?.data;
                if (payload?.accessToken) {
                  setStoredAuth(payload);
                  return payload.accessToken;
                }
                throw new Error('Refresh failed');
              })
              .finally(() => {
                refreshPromise = null;
              });
          }

          const newAccessToken = await refreshPromise;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosClient(originalRequest);
        } catch {
          clearStoredAuth();
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
