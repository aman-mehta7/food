import { NextResponse } from "next/server";
import { getAuthCookieOptions, getBackendBaseUrl } from "@/lib/auth/config";
import type { AuthUser } from "@/lib/types";

export type BackendAuthSuccess = {
  message?: string;
  token?: string;
  accessToken?: string;
  user: AuthUser;
};

export type BackendResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; message: string };

const BFF_HOP_HEADER = "x-bite-bff-hop";

/**
 * Parses a JSON object body safely, returning null for malformed payloads or non-objects.
 */
export async function parseJsonObject(
  request: Request,
): Promise<Record<string, unknown> | null> {
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * Proxies an auth request from a Next.js Route Handler to food_delivery_backend.
 * Guards against accidental self-recursion when both servers default to port 3000.
 */
export async function callBackendAuth<T>(
  request: Request,
  path: string,
  init: {
    method: "GET" | "POST";
    body?: unknown;
    token?: string;
  },
): Promise<BackendResult<T>> {
  if (request.headers.get(BFF_HOP_HEADER) === "1") {
    return {
      ok: false,
      status: 502,
      message:
        "Backend API URL points to this Next.js server. Set BACKEND_API_URL to your food-delivery-backend origin (for example http://localhost:5000, or run Next.js on another port).",
    };
  }

  const baseUrl = getBackendBaseUrl();

  let targetUrl: URL;
  try {
    targetUrl = new URL(path, `${baseUrl}/`);
  } catch {
    return {
      ok: false,
      status: 500,
      message: "Invalid BACKEND_API_URL configuration.",
    };
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    [BFF_HOP_HEADER]: "1",
  };

  if (init.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (init.token) {
    headers.Authorization = `Bearer ${init.token}`;
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: init.method,
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });

    const payload = (await upstream.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;

    if (!upstream.ok) {
      const message =
        typeof payload.message === "string" && payload.message.trim()
          ? payload.message
          : `Authentication request failed (${upstream.status}).`;

      return {
        ok: false,
        status: upstream.status,
        message,
      };
    }

    return {
      ok: true,
      status: upstream.status,
      data: payload as T,
    };
  } catch {
    return {
      ok: false,
      status: 503,
      message:
        "Unable to reach the authentication server. Make sure food-delivery-backend is running and BACKEND_API_URL is configured.",
    };
  }
}

/**
 * Converts a login/register backend response into a same-origin response with an HttpOnly session cookie.
 */
export function buildAuthSessionResponse(
  result: BackendResult<BackendAuthSuccess>,
  successStatus: number,
  fallbackMessage: string,
): NextResponse {
  if (!result.ok) {
    return NextResponse.json(
      { message: result.message },
      { status: result.status },
    );
  }

  const rawToken = result.data.token ?? result.data.accessToken;
  const token =
    typeof rawToken === "string" && rawToken.length > 0 ? rawToken : null;

  if (!token || !result.data.user) {
    return NextResponse.json(
      { message: "Authentication server returned an incomplete response" },
      { status: 502 },
    );
  }

  const response = NextResponse.json(
    {
      message: result.data.message ?? fallbackMessage,
      user: result.data.user,
    },
    { status: successStatus },
  );

  response.cookies.set({
    ...getAuthCookieOptions(),
    value: token,
  });

  return response;
}
