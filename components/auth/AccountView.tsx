"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth/store";
import type { UserRole } from "@/lib/types";

const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  restaurant_owner: "Restaurant Owner",
  delivery_partner: "Delivery Partner",
  admin: "Administrator",
};

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  customer: "Browse dishes, build your cart, and track upcoming deliveries.",
  restaurant_owner:
    "Signed in with a restaurant owner role. Partner tools connect here as kitchen endpoints go live.",
  delivery_partner:
    "Signed in with a delivery partner role. Courier tools connect here as dispatch endpoints go live.",
  admin:
    "Signed in with an administrator role. Platform management tools connect here as admin endpoints go live.",
};

function getInitials(firstName: string, lastName?: string): string {
  const first = firstName.trim().charAt(0);
  const last = (lastName ?? "").trim().charAt(0);
  return `${first}${last}`.toUpperCase() || "B";
}

export function AccountView() {
  const { user, isLoading, isAuthenticated, logout, refreshUser } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-8">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 animate-pulse rounded-full bg-surface-muted" />
          <div className="space-y-2">
            <div className="h-5 w-40 animate-pulse rounded-full bg-surface-muted" />
            <div className="h-4 w-56 animate-pulse rounded-full bg-surface-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-8 sm:p-10">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
          Not signed in
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl text-foreground">
          Sign in to view your account
        </h2>
        <p className="mt-2 max-w-md text-sm text-muted">
          Sign in with your email and password or create a new Bite account to
          access your profile.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/login?next=/account"
            className="inline-flex items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            Sign in
          </Link>
          <Link
            href="/register?next=/account"
            className="inline-flex items-center justify-center rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent/60 hover:text-accent"
          >
            Create account
          </Link>
        </div>
      </div>
    );
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const roleLabel = ROLE_LABELS[user.role] ?? user.role;
  const roleDescription =
    ROLE_DESCRIPTIONS[user.role] ?? ROLE_DESCRIPTIONS.customer;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border bg-surface p-7 sm:p-9">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {user.profileImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.profileImageUrl}
                alt={fullName}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-full border border-border object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/40 bg-accent/15 font-[family-name:var(--font-display)] text-lg text-accent">
                {getInitials(user.firstName, user.lastName)}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-[family-name:var(--font-display)] text-2xl text-foreground">
                  {fullName}
                </h2>
                <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-0.5 text-xs font-medium text-accent">
                  {roleLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => refreshUser()}
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-border px-4 py-2 text-xs font-medium text-muted transition-colors hover:border-accent/60 hover:text-foreground"
            >
              Refresh
            </button>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center justify-center rounded-full bg-accent px-5 py-2 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>

        <dl className="mt-8 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-[0.12em] text-muted">
              First name
            </dt>
            <dd className="mt-1 text-sm text-foreground">{user.firstName}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-[0.12em] text-muted">
              Last name
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {user.lastName || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-[0.12em] text-muted">
              Email address
            </dt>
            <dd className="mt-1 text-sm text-foreground">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-[0.12em] text-muted">
              Phone
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {user.phone || "Not provided"}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-3xl border border-border bg-surface-muted/60 p-7 sm:p-8">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
          {roleLabel} experience
        </p>
        <p className="mt-2 text-sm text-muted">{roleDescription}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/menu"
            className="inline-flex items-center justify-center rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent/60 hover:text-accent"
          >
            Browse menu
          </Link>
          <Link
            href="/cart"
            className="inline-flex items-center justify-center rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent/60 hover:text-accent"
          >
            View cart
          </Link>
        </div>
      </section>
    </div>
  );
}
