import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Create account",
};

function AuthFormFallback() {
  return (
    <div className="h-[520px] animate-pulse rounded-3xl border border-border bg-surface p-8" />
  );
}

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16 sm:py-20">
      <Suspense fallback={<AuthFormFallback />}>
        <AuthForm mode="register" />
      </Suspense>
    </div>
  );
}
