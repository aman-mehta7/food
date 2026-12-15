import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign in",
};

function AuthFormFallback() {
  return (
    <div className="h-[460px] animate-pulse rounded-3xl border border-border bg-surface p-8" />
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16 sm:py-20">
      <Suspense fallback={<AuthFormFallback />}>
        <AuthForm mode="login" />
      </Suspense>
    </div>
  );
}
