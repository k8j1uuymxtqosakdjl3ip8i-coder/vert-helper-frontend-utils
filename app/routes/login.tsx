import { useEffect } from "react";
import config from "~/common/config";

export default function LoginRoute() {
  useEffect(() => {
    if (config.casLoginUrl) {
      window.location.href = config.casLoginUrl;
    }
  }, []);

  return (
    <main className="min-h-screen grid place-items-center">
      <p className="text-slate-600">Redirecionando para autenticação...</p>
    </main>
  );
}
