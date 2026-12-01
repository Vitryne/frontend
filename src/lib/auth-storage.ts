const TOKEN_KEY = "vitryne:access-token";
const REFRESH_KEY = "vitryne:refresh-token";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export const saveSession = (tokens: AuthTokens, remember: boolean) => {
  clearToken();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, tokens.accessToken);
  storage.setItem(REFRESH_KEY, tokens.refreshToken);
};

export const updateSession = (tokens: AuthTokens) => {
  const storage =
    localStorage.getItem(REFRESH_KEY) !== null ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, tokens.accessToken);
  storage.setItem(REFRESH_KEY, tokens.refreshToken);
};

export const getToken = (): string | null => {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
};

export const getRefreshToken = (): string | null => {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem(REFRESH_KEY) ?? sessionStorage.getItem(REFRESH_KEY)
  );
};

export const clearToken = () => {
  if (typeof window === "undefined") return;
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem(TOKEN_KEY);
    storage.removeItem(REFRESH_KEY);
  }
};

export interface SessionUser {
  email: string;
  role: string;
}

export const getSessionUser = (): SessionUser | null => {
  const token = getToken();
  if (!token) return null;

  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0));
    const claims = JSON.parse(new TextDecoder().decode(bytes));

    if (typeof claims.email !== "string") return null;

    return { email: claims.email, role: String(claims.role ?? "") };
  } catch {
    return null;
  }
};

const ROLE_LABELS: Record<string, string> = {
  STORE: "Lojista",
  ADMIN: "Administrador",
  DELIVERER: "Entregador",
  CONSUMER: "Cliente",
};

export const getRoleLabel = (role: string): string => ROLE_LABELS[role] ?? role;
