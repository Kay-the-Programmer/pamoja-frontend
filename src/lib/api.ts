import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const BASE_URL = (import.meta.env.VITE_API_URL as string) || 'http://localhost:4000';

const USER_KEY = 'chilimba_user';

export const tokenStore = {
  get access() {
    return localStorage.getItem('chilimba_access');
  },
  get refresh() {
    return localStorage.getItem('chilimba_refresh');
  },
  set(access: string, refresh: string) {
    localStorage.setItem('chilimba_access', access);
    localStorage.setItem('chilimba_refresh', refresh);
  },
  // Cache the signed-in user so the app can render immediately on reload
  // instead of bouncing through the login screen while it revalidates.
  getUser<T = unknown>(): T | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  setUser(user: unknown) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem('chilimba_access');
    localStorage.removeItem('chilimba_refresh');
    localStorage.removeItem(USER_KEY);
  },
};

export const api = axios.create({ baseURL: `${BASE_URL}/api` });

api.interceptors.request.use((cfg: InternalAxiosRequestConfig) => {
  const token = tokenStore.access;
  if (token) {
    cfg.headers.Authorization = `Bearer ${token}`;
  }
  return cfg;
});

let refreshing: Promise<string | null> | null = null;

const doRefresh = async (): Promise<string | null> => {
  const refresh = tokenStore.refresh;
  if (!refresh) return null;
  try {
    const { data } = await axios.post(`${BASE_URL}/api/auth/refresh`, { refreshToken: refresh });
    tokenStore.set(data.accessToken, data.refreshToken);
    return data.accessToken;
  } catch {
    tokenStore.clear();
    return null;
  }
};

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      refreshing = refreshing || doRefresh();
      const newToken = await refreshing;
      refreshing = null;
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }
      tokenStore.clear();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const apiErrorMessage = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    return (err.response?.data as { error?: string })?.error || err.message;
  }
  return 'Something went wrong';
};
