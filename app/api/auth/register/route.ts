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

  const firstName =
    typeof body.firstName === "string" ? body.firstName.trim() : "";
  const lastName =
    typeof body.lastName === "string" ? body.lastName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!firstName || !lastName || !email || !password) {
    return NextResponse.json(
      { message: "First name, last name, email, and password are required" },
      { status: 400 },
    );
  }

  if (password.length < 8 || password.length > 80) {
    return NextResponse.json(
      { message: "Password must be between 8 and 80 characters" },
      { status: 400 },
    );
  }

  const result = await callBackendAuth<BackendAuthSuccess>(
    request,
    "/api/auth/register",
    {
      method: "POST",
      body: { firstName, lastName, email, password },
    },
  );

  return buildAuthSessionResponse(result, 201, "User Registration Successful");
}
