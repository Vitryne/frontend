import axios, {
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
import { refreshSession } from "@/lib/auth-refresh";
import { clearToken, getToken } from "@/lib/auth-storage";

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

export const useHttp = () => {
  const http = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  http.interceptors.request.use((config) => {
    const token = getToken();

    if (token && !config.url?.startsWith("/auth/")) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  http.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
      const config = error.config as RetriableConfig | undefined;
      const isAuthRoute = config?.url?.startsWith("/auth/");

      if (
        error.response?.status === 401 &&
        config &&
        !isAuthRoute &&
        typeof window !== "undefined"
      ) {
        if (!config._retried) {
          config._retried = true;
          try {
            const accessToken = await refreshSession();
            if (accessToken) {
              config.headers.Authorization = `Bearer ${accessToken}`;
              return http.request(config);
            }
          } catch {
            return Promise.reject(error);
          }
        }

        clearToken();
        window.location.replace("/login");
      }

      console.error("Erro na requisição:", error);
      return Promise.reject(error);
    },
  );

  return http;
};
