"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthUser, LoginInput, RegisterInput } from "@/lib/types";

export class AuthApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
  }
}

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const AUTH_CHANNEL = "bite-auth";

async function requestAuthJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  const data = (await response.json().catch(() => ({}))) as {
    message?: string;
  } & T;

  if (!response.ok) {
    throw new AuthApiError(
      data.message || `Request failed (${response.status})`,
      response.status,
    );
  }

  return data;
}

function broadcastAuthChange(user: AuthUser | null) {
  if (typeof BroadcastChannel === "undefined") return;
  try {
    const channel = new BroadcastChannel(AUTH_CHANNEL);
    channel.postMessage({ type: "auth-sync", user });
    channel.close();
  } catch {
    // Ignore BroadcastChannel errors in restricted contexts.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const data = await requestAuthJson<{ user: AuthUser }>("/api/auth/me", {
        method: "GET",
      });
      setUser(data.user);
      setStatus("authenticated");
      return data.user;
    } catch (error) {
      if (error instanceof AuthApiError && (error.status === 401 || error.status === 403)) {
        setUser(null);
        setStatus("unauthenticated");
        return null;
      }
      setUser(null);
      setStatus("unauthenticated");
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    requestAuthJson<{ user: AuthUser }>("/api/auth/me", { method: "GET" })
      .then((data) => {
        if (!active) return;
        setUser(data.user);
        setStatus("authenticated");
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setStatus("unauthenticated");
      });

    if (typeof BroadcastChannel === "undefined") {
      return () => {
        active = false;
      };
    }

    const channel = new BroadcastChannel(AUTH_CHANNEL);
    channel.onmessage = (event: MessageEvent<{ type?: string; user?: AuthUser | null }>) => {
      if (event.data?.type !== "auth-sync") return;
      const nextUser = event.data.user ?? null;
      setUser(nextUser);
      setStatus(nextUser ? "authenticated" : "unauthenticated");
    };

    return () => {
      active = false;
      channel.close();
    };
  }, []);

  const login = useCallback(async (input: LoginInput): Promise<AuthUser> => {
    const data = await requestAuthJson<{ user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
    setUser(data.user);
    setStatus("authenticated");
    broadcastAuthChange(data.user);
    return data.user;
  }, []);

  const register = useCallback(
    async (input: RegisterInput): Promise<AuthUser> => {
      const data = await requestAuthJson<{ user: AuthUser }>(
        "/api/auth/register",
        {
          method: "POST",
          body: JSON.stringify(input),
        },
      );
      setUser(data.user);
      setStatus("authenticated");
      broadcastAuthChange(data.user);
      return data.user;
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await requestAuthJson<{ message: string }>("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      setUser(null);
      setStatus("unauthenticated");
      broadcastAuthChange(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isLoading: status === "loading",
      isAuthenticated: status === "authenticated",
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, status, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
