import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Cart",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight text-foreground">
        Cart
      </h1>
      <p className="mt-3 max-w-md text-muted">
        Client cart store is wired. Controls and checkout come later.
      </p>
      <div className="mt-10">
        <CartView />
      </div>
    </div>
  );
}
