import { useEffect } from "react";
import { useNavigate, useParams } from "@remix-run/react";
import { auth } from "~/common/auth.client";
import routes from "~/common/routes";

export default function AuthTokenRoute() {
  const navigate = useNavigate();
  const { accessToken, refreshToken } = useParams();

  useEffect(() => {
    if (!accessToken || !refreshToken) {
      navigate(routes.login, { replace: true });
      return;
    }

    auth.setTokens(accessToken, refreshToken);
    navigate(routes.ecosystems, { replace: true });
  }, [accessToken, refreshToken, navigate]);

  return null;
}
