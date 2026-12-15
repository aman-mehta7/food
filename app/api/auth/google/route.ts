import { type NextRequest, NextResponse } from "next/server";
import { getBackendBaseUrl } from "@/lib/auth/config";

export async function GET(request: NextRequest) {
  const backendBase = getBackendBaseUrl();
  const targetUrl = new URL("/api/auth/google", `${backendBase}/`);

  if (targetUrl.origin === request.nextUrl.origin) {
    const fallbackUrl = new URL("/login", request.nextUrl.origin);
    fallbackUrl.searchParams.set("error", "backend_url_conflict");
    return NextResponse.redirect(fallbackUrl);
  }

  return NextResponse.redirect(targetUrl);
}
