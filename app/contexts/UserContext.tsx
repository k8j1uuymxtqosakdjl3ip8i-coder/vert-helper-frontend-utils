import { createContext, useContext } from "react";
import type { MeResponse } from "~/types/api";

interface UserContextValue {
  user: MeResponse | null;
}

const UserContext = createContext<UserContextValue>({ user: null });

export function UserProvider({
  user,
  children
}: {
  user: MeResponse | null;
  children: React.ReactNode;
}) {
  return <UserContext.Provider value={{ user }}>{children}</UserContext.Provider>;
}

export function useUser() {
  return useContext(UserContext);
}
