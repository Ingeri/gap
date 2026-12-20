"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type AuthMode = "login" | "register";

type AuthModalState = {
  isOpen: boolean;
  mode: AuthMode;
  nextPath?: string;
};

type AuthModalContextValue = AuthModalState & {
  openLogin: (nextPath?: string) => void;
  openRegister: (nextPath?: string) => void;
  close: () => void;
};

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthModalState>({
    isOpen: false,
    mode: "login",
  });

  const openLogin = useCallback((nextPath?: string) => {
    setState({ isOpen: true, mode: "login", nextPath });
  }, []);

  const openRegister = useCallback((nextPath?: string) => {
    setState({ isOpen: true, mode: "register", nextPath });
  }, []);

  const close = useCallback(() => {
    setState((current) => ({ ...current, isOpen: false }));
  }, []);

  const value = useMemo(
    () => ({ ...state, openLogin, openRegister, close }),
    [state, openLogin, openRegister, close],
  );

  return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>;
}

export function useAuthModal() {
  const context = useContext(AuthModalContext);
  if (!context) throw new Error("useAuthModal must be used within AuthModalProvider");
  return context;
}
