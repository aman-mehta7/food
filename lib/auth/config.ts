export const AUTH_COOKIE_NAME = "bite_auth_token";
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24; // 1 day, matching backend JWT_EXPIRES_IN default

/**
 * Resolves the food-delivery-backend base URL for server-side BFF requests and redirects.
 */
export function getBackendBaseUrl(): string {
  const raw =
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3000";

  return raw.trim().replace(/\/+$/, "");
}

export function getAuthCookieOptions(maxAge = AUTH_COOKIE_MAX_AGE) {
  return {
    name: AUTH_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
