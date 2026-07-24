import { Outlet, useLocation, useNavigate } from "@remix-run/react";
import {
  Icons,
  LayoutApp,
  NavbarApp,
  SidebarMenu
} from "@vert-capital/design-system-ui";
import { useEffect, useMemo, useState } from "react";
import { auth } from "~/common/auth.client";
import routes from "~/common/routes";
import { UserProvider } from "~/contexts/UserContext";
import { useMe } from "~/hooks/useMe";

function getIniciais(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return ((parts[0][0] ?? "") + (parts[parts.length - 1][0] ?? "")).toUpperCase();
}

export default function ProtectedLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    if (!auth.getAccessToken()) {
      navigate(routes.login, { replace: true });
    }
  }, [navigate]);

  const { data: user } = useMe(typeof window !== "undefined" && Boolean(auth?.getAccessToken()));

  const userProps = user
    ? {
        id: Number(user.id) || 0,
        nomeCompleto: user.name,
        email: user.email,
        iniciais: getIniciais(user.name)
      }
    : undefined;

  const links = useMemo(
    () => [
      {
        title: "Ecossistemas",
        icon: Icons.Grid3X3,
        variant: "default" as const,
        active: pathname === routes.ecosystems,
        onClick: () => navigate(routes.ecosystems)
      }
    ],
    [navigate, pathname]
  );

  return (
    <UserProvider user={user || null}>
      <LayoutApp
        pathname={pathname}
        isCollapsed={isCollapsed}
        preventingScrollRoutes={[]}
        sibebar={
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-center border-b border-slate-200 px-4 py-4">
              <img
                src={isCollapsed ? "/resources/images/logo.svg" : "/resources/images/logo-full.svg"}
                alt="Logo"
                className={`${isCollapsed ? "h-8 w-8" : "h-8"}`}
              />
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarMenu
                isCollapsed={isCollapsed}
                links={links}
              />
            </div>
          </div>
        }
        navbar={
          <NavbarApp
            user={userProps}
            hideApps
            setCollapsed={() => setIsCollapsed((c) => !c)}
            logout={() => {
              auth.clearTokens();
              navigate(routes.login, { replace: true });
            }}
          />
        }
        content={<Outlet />}
      />
    </UserProvider>
  );
}

