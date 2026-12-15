"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthApiError, useAuth } from "@/lib/auth/store";

type AuthFormProps = {
  mode: "login" | "register";
};

function sanitizeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/account";
  }
  return raw;
}

function getInitialError(errorParam: string | null): string | null {
  if (errorParam === "backend_url_conflict") {
    return "BACKEND_API_URL points to the frontend origin. Point BACKEND_API_URL to your food-delivery-backend server (or run Next.js on a different port) to use Google sign-in.";
  }
  return null;
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.04-4.38 3.04-7.48 0-.72-.06-1.42-.19-2.1H12Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.97-.9 6.62-2.42l-3.3-2.56c-.91.61-2.08.98-3.32.98-2.55 0-4.72-1.72-5.49-4.04l-3.41 2.63C4.76 19.77 8.12 22 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.51 13.96A5.99 5.99 0 0 1 6.2 12c0-.68.12-1.34.31-1.96L3.1 7.41A9.97 9.97 0 0 0 2 12c0 1.61.39 3.13 1.1 4.59l3.41-2.63Z"
      />
      <path
        fill="#4285F4"
        d="M12 6c1.47 0 2.79.51 3.83 1.5l2.87-2.87C16.96 2.99 14.7 2 12 2 8.12 2 4.76 4.23 3.1 7.41l3.41 2.63C7.28 7.72 9.45 6 12 6Z"
      />
    </svg>
  );
}

export function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = sanitizeNextPath(searchParams.get("next"));
  const { user, isAuthenticated, login, register, logout } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(() =>
    getInitialError(searchParams.get("error")),
  );
  const [conflictEmail, setConflictEmail] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setConflictEmail(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (isRegister) {
      const trimmedFirst = firstName.trim();
      const trimmedLast = lastName.trim();
      if (!trimmedFirst || !trimmedLast) {
        setError("Please enter both your first and last name.");
        return;
      }
      if (password.length < 8 || password.length > 80) {
        setError("Password must be between 8 and 80 characters.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await register({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: trimmedEmail,
          password,
        });
      } else {
        await login({
          email: trimmedEmail,
          password,
        });
      }
      router.push(nextPath);
    } catch (err) {
      if (err instanceof AuthApiError) {
        setError(err.message);
        if (err.status === 409) {
          setConflictEmail(true);
        }
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (isAuthenticated && user) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-7 shadow-sm sm:p-9">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
          Signed in
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl text-foreground">
          Welcome back, {user.firstName}
        </h2>
        <p className="mt-2 text-sm text-muted">
          You are currently signed in as{" "}
          <span className="text-foreground">{user.email}</span>.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={nextPath}
            className="inline-flex items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            Continue
          </Link>
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex cursor-pointer items-center justify-center rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent/60 hover:text-accent"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const alternateHref = searchParams.get("next")
    ? `${isRegister ? "/login" : "/register"}?next=${encodeURIComponent(nextPath)}`
    : isRegister
      ? "/login"
      : "/register";

  return (
    <div className="rounded-3xl border border-border bg-surface p-7 shadow-[0_24px_60px_-28px_rgba(217,38,32,0.22)] sm:p-9">
      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
          {isRegister ? "Join Bite" : "Welcome back"}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-tight text-foreground sm:text-4xl">
          {isRegister ? "Create your account" : "Sign in to Bite"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {isRegister
            ? "Save your profile and get ready for seamless ordering."
            : "Access your account, saved preferences, and orders."}
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-foreground"
        >
          <p>{error}</p>
          {conflictEmail ? (
            <Link
              href={alternateHref}
              className="mt-1.5 inline-block text-xs font-medium text-accent underline underline-offset-4"
            >
              Sign in instead
            </Link>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {isRegister ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="auth-first-name"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                First name
              </label>
              <input
                id="auth-first-name"
                name="firstName"
                type="text"
                autoComplete="given-name"
                required
                maxLength={60}
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                placeholder="Alex"
                className="mt-1.5 w-full rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted/60 transition-colors focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-last-name"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
              >
                Last name
              </label>
              <input
                id="auth-last-name"
                name="lastName"
                type="text"
                autoComplete="family-name"
                required
                maxLength={60}
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                placeholder="Johnson"
                className="mt-1.5 w-full rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted/60 transition-colors focus:border-accent focus:outline-none"
              />
            </div>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
          >
            Email
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="alex@example.com"
            className="mt-1.5 w-full rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted/60 transition-colors focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium uppercase tracking-[0.12em] text-muted"
            >
              Password
            </label>
            {isRegister ? (
              <span className="text-xs text-muted">8–80 characters</span>
            ) : null}
          </div>
          <div className="relative mt-1.5">
            <input
              id="auth-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              minLength={isRegister ? 8 : undefined}
              maxLength={80}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-border bg-background px-4 py-2.5 pr-16 text-sm text-foreground placeholder:text-muted/60 transition-colors focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-3 my-auto h-fit cursor-pointer text-xs font-medium text-muted transition-colors hover:text-foreground"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-accent px-5 py-3 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? isRegister
              ? "Creating account…"
              : "Signing in…"
            : isRegister
              ? "Create account"
              : "Sign in"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" />
        <span>or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <a
        href="/api/auth/google"
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent/60 hover:text-accent"
      >
        <GoogleMark />
        <span>Continue with Google</span>
      </a>

      <p className="mt-6 text-center text-sm text-muted">
        {isRegister ? "Already have an account? " : "New to Bite? "}
        <Link
          href={alternateHref}
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
