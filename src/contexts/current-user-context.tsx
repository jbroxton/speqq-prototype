"use client";

import * as React from "react";
import type { User } from "@prisma/client";

type CurrentUserContextValue = {
  user: User | null;
};

const CurrentUserContext = React.createContext<CurrentUserContextValue | undefined>(undefined);

type CurrentUserProviderProps = {
  user: User | null;
  children: React.ReactNode;
};

export function CurrentUserProvider({ user, children }: CurrentUserProviderProps) {
  const value = React.useMemo<CurrentUserContextValue>(() => ({ user }), [user]);
  return <CurrentUserContext.Provider value={value}>{children}</CurrentUserContext.Provider>;
}

export function useCurrentUser() {
  const context = React.useContext(CurrentUserContext);
  if (context === undefined) {
    throw new Error("useCurrentUser must be used within a CurrentUserProvider");
  }
  return context.user;
}
