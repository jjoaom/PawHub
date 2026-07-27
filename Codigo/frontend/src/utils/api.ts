import axios from "axios";
import { useAuthStore } from "../store/useAuthStore";

export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;

  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let isRefreshing = false;
let pendingRequests: Array<() => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    if (
      originalRequest.url?.includes("/auth/login") ||
      originalRequest.url?.includes("/auth/refresh") ||
      originalRequest.url?.includes("/auth/logout")
    ) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve) => {
          pendingRequests.push(() => {
            originalRequest.headers.Authorization =
              `Bearer ${useAuthStore.getState().accessToken}`;
            resolve(api(originalRequest));
          });
        });
      }

      isRefreshing = true;

      try {
        const { data } = await api.post("/auth/refresh");

        useAuthStore.getState().setSession(data.accessToken, data.user);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;

        const pending = pendingRequests;
        pendingRequests = [];
        pending.forEach((cb) => cb());

        return api(originalRequest);
      } catch (e) {
        isRefreshing = false;
        pendingRequests = [];
        useAuthStore.getState().clearSession();
        return Promise.reject(e);
      }
    }

    return Promise.reject(error);
  }
);
