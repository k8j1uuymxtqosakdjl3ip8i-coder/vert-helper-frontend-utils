const ACCESS_TOKEN_KEY = "HELPER_ACCESS_TOKEN";
const REFRESH_TOKEN_KEY = "HELPER_REFRESH_TOKEN";

function safeStorage() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage;
}

export const auth = {
  getAccessToken() {
    return safeStorage()?.getItem(ACCESS_TOKEN_KEY) || null;
  },
  getRefreshToken() {
    return safeStorage()?.getItem(REFRESH_TOKEN_KEY) || null;
  },
  setTokens(accessToken: string, refreshToken: string) {
    const storage = safeStorage();
    if (!storage) {
      return;
    }

    storage.setItem(ACCESS_TOKEN_KEY, accessToken);
    storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },
  clearTokens() {
    const storage = safeStorage();
    if (!storage) {
      return;
    }

    storage.removeItem(ACCESS_TOKEN_KEY);
    storage.removeItem(REFRESH_TOKEN_KEY);
  }
};
