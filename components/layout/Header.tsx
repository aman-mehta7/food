"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/store";
import { useCart } from "@/lib/cart/store";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/cart", label: "Cart" },
] as const;

export function Header() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { user, isLoading } = useAuth();
  const isHome = pathname === "/";

  const accountActive =
    pathname === "/account" || pathname === "/login" || pathname === "/register";

  return (
    <header
      className={
        isHome
          ? "absolute inset-x-0 top-0 z-50 bg-transparent"
          : "sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur-sm"
      }
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-foreground"
        >
          Bite
        </Link>
        <div className="flex items-center gap-3 sm:gap-5">
          <nav className="flex items-center gap-4 text-sm sm:gap-6">
            {links.map((link) => {
              const active = pathname === link.href;
              const label =
                link.href === "/cart" && itemCount > 0
                  ? `Cart (${itemCount})`
                  : link.label;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    active
                      ? "text-accent"
                      : "text-muted transition-colors hover:text-foreground"
                  }
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {isLoading ? (
            <span
              aria-hidden="true"
              className="inline-block h-7 w-16 animate-pulse rounded-full border border-border/70 bg-surface/50"
            />
          ) : user ? (
            <Link
              href="/account"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-sm transition-colors ${
                accountActive
                  ? "border-accent/60 bg-accent/10 text-accent"
                  : "border-border bg-surface/85 text-foreground hover:border-accent/60 hover:text-accent"
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent/20 text-[10px] font-semibold text-accent">
                {user.firstName.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[90px] truncate">{user.firstName}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-sm transition-colors ${
                accountActive
                  ? "border-accent/60 bg-accent/10 text-accent"
                  : "border-border bg-surface/85 text-foreground hover:border-accent/60 hover:text-accent"
              }`}
            >
              Sign in
            </Link>
          )}

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
