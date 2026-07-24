const config = {
  appName: "Vert Helper",
  casLoginUrl: import.meta.env.VITE_CAS_LOGIN_URL || "",
  helperApiUrl: import.meta.env.VITE_HELPER_API || "http://localhost:5000"
};

export default config;
