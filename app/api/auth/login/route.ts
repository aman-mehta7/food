import { NextResponse } from "next/server";
import {
  buildAuthSessionResponse,
  callBackendAuth,
  parseJsonObject,
  type BackendAuthSuccess,
} from "@/lib/auth/backend";

export async function POST(request: Request) {
  const body = await parseJsonObject(request);
  if (!body) {
    return NextResponse.json(
      { message: "Invalid request payload" },
      { status: 400 },
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { message: "Email and password are required" },
      { status: 400 },
    );
  }

  const result = await callBackendAuth<BackendAuthSuccess>(
    request,
    "/api/auth/login",
    {
      method: "POST",
      body: { email, password },
    },
  );

  return buildAuthSessionResponse(result, 200, "Login successful");
}
