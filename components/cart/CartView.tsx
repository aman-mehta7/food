"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth/store";
import { useCart } from "@/lib/cart/store";
import { CartLine } from "@/components/cart/CartLine";

export function CartView() {
  const { lines, subtotal, itemCount } = useCart();
  const { user, isLoading } = useAuth();

  if (itemCount === 0) {
    return (
      <div className="border-t border-border py-8">
        <p className="text-muted">Your cart is empty.</p>
        <Link
          href="/menu"
          className="mt-4 inline-block text-accent underline-offset-4 hover:underline"
        >
          Browse the menu
        </Link>
      </div>
    );
  }

  return (
    <div>
      {lines.map((line) => (
        <CartLine key={line.foodId} line={line} />
      ))}
      <div className="mt-6 flex items-baseline justify-between border-t border-border pt-4">
        <p className="text-muted">Subtotal</p>
        <p className="font-[family-name:var(--font-display)] text-xl text-foreground">
          ${subtotal.toFixed(2)}
        </p>
      </div>
      {!isLoading ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-sm">
          {user ? (
            <>
              <p className="text-muted">
                Ordering as{" "}
                <span className="font-medium text-foreground">
                  {user.firstName}
                </span>{" "}
                ({user.email})
              </p>
              <Link
                href="/account"
                className="text-xs font-medium text-accent underline-offset-4 hover:underline"
              >
                Account
              </Link>
            </>
          ) : (
            <>
              <p className="text-muted">
                Sign in to link this cart with your Bite account.
              </p>
              <Link
                href="/login?next=/cart"
                className="inline-flex items-center rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90"
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
