import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { callBackendAuth } from "@/lib/auth/backend";
import { AUTH_COOKIE_NAME, getAuthCookieOptions } from "@/lib/auth/config";
import type { AuthUser } from "@/lib/types";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Not authenticated" },
      { status: 401 },
    );
  }

  const result = await callBackendAuth<{ user: AuthUser }>(
    request,
    "/api/auth/me",
    {
      method: "GET",
      token,
    },
  );

  if (!result.ok) {
    const response = NextResponse.json(
      { message: result.message },
      { status: result.status },
    );

    if (result.status === 401 || result.status === 403) {
      response.cookies.set({
        ...getAuthCookieOptions(0),
        value: "",
      });
    }

    return response;
  }

  return NextResponse.json({ user: result.data.user }, { status: 200 });
}
