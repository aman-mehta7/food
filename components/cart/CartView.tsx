"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart/store";
import { CartLine } from "@/components/cart/CartLine";

export function CartView() {
  const { lines, subtotal, itemCount } = useCart();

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
    </div>
  );
}
