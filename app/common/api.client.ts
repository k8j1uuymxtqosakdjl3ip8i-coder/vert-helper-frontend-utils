import config from "~/common/config";
import { auth } from "~/common/auth.client";

type RequestInitExtra = RequestInit & {
  skipAuth?: boolean;
};

async function refreshToken() {
  const refresh = auth.getRefreshToken();
  if (!refresh) {
    auth.clearTokens();
    return null;
  }

  return null;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInitExtra = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});

  if (!options.skipAuth) {
    const token = auth.getAccessToken();
    if (token) {
      headers.set("Authorization", `JWT ${token}`);
    }
  }

  const response = await fetch(`${config.helperApiUrl}${path}`, {
    ...options,
    headers
  });

  if (response.status === 401 && !options.skipAuth) {
    await refreshToken();
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Erro na API: ${response.status}`);
  }

  return response.json() as Promise<T>;
}
