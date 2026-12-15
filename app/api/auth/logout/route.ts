import { NextResponse } from "next/server";
import { getAuthCookieOptions } from "@/lib/auth/config";

export async function POST() {
  const response = NextResponse.json({ message: "Signed out" }, { status: 200 });

  response.cookies.set({
    ...getAuthCookieOptions(0),
    value: "",
  });

  return response;
}
