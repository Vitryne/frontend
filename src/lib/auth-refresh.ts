import axios from "axios";
import {
  clearToken,
  getRefreshToken,
  getToken,
  updateSession,
  type AuthTokens,
} from "@/lib/auth-storage";

const LOCK_NAME = "vitryne:refresh-session";

let inFlight: Promise<string | null> | null = null;

const requestNewTokens = async (
  refreshToken: string,
): Promise<AuthTokens | null> => {
  try {
    const { data } = await axios.post<AuthTokens>(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
      { refreshToken },
    );
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return null;
    }
    throw error;
  }
};

const refresh = async (): Promise<string | null> => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  const tokens = await requestNewTokens(refreshToken);
  if (!tokens) {
    clearToken();
    return null;
  }

  updateSession(tokens);
  return tokens.accessToken;
};

const refreshExclusive = async (staleAccessToken: string | null) => {
  const run = async () => {
    const current = getToken();
    if (current && current !== staleAccessToken) return current;
    return refresh();
  };

  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request(LOCK_NAME, run);
  }
  return run();
};

export const refreshSession = (): Promise<string | null> => {
  if (!inFlight) {
    const stale = getToken();
    inFlight = refreshExclusive(stale).finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
};
