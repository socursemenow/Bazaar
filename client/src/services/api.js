import axios from "axios";

const BASE = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/$/, "") + "/api"
  : "/api";

const api = axios.create({
  baseURL: BASE,
  withCredentials: true,
});

const SKIP_REFRESH = ["/auth/refresh", "/auth/login", "/auth/register", "/auth/me"];

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original    = err.config;
    const isAuthRoute = SKIP_REFRESH.some((p) => original.url?.includes(p));

    if (err.response?.status === 401 && !original._retry && !isAuthRoute) {
      original._retry = true;
      try {
        await axios.post(
          import.meta.env.VITE_API_URL
            ? `${import.meta.env.VITE_API_URL}/api/auth/refresh`
            : "/api/auth/refresh",
          {},
          { withCredentials: true }
        );
        return api(original);
      } catch {
        // Refresh failed silently
      }
    }
    return Promise.reject(err);
  }
);

export default api;