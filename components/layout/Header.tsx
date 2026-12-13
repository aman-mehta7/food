"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const isHome = pathname === "/";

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
        <div className="flex items-center gap-4 sm:gap-6">
          <nav className="flex items-center gap-5 text-sm sm:gap-6">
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
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
