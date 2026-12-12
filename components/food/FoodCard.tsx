"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart/store";
import { FoodArtwork } from "@/components/food/FoodArtwork";
import type { FoodItem } from "@/lib/types";

type FoodCardProps = {
  item: FoodItem;
};

/** Clean, modern vertical e-commerce product card. */
export function FoodCard({ item }: FoodCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleAdd = () => {
    addItem(item.id, 1);
    setAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_16px_36px_-22px_rgba(28,20,16,0.18)]">
      {/* Product visual frame */}
      <div className="relative flex h-44 items-center justify-center border-b border-border/70 bg-surface-muted/45 p-6">
        <span className="absolute top-3.5 left-4 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
          {item.category}
        </span>

        {item.featured && (
          <span className="absolute top-3 right-3.5 rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-accent">
            Popular
          </span>
        )}

        <div className="transition-transform duration-300 ease-out group-hover:scale-105">
          <FoodArtwork
            category={item.category}
            variant={item.id}
            className="h-24 w-24"
          />
        </div>
      </div>

      {/* Product details & action */}
      <div className="flex flex-1 flex-col justify-between gap-5 p-5">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-[family-name:var(--font-display)] text-lg leading-snug tracking-tight text-foreground">
              {item.name}
            </h3>
            <p className="shrink-0 font-[family-name:var(--font-display)] text-base font-medium text-foreground">
              ${item.price.toFixed(2)}
            </p>
          </div>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
            {item.description}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className={`w-full cursor-pointer rounded-full py-2.5 text-xs font-medium tracking-wide transition-colors active:scale-[0.99] ${
            added
              ? "bg-fresh text-accent-foreground"
              : "bg-foreground text-background hover:bg-accent hover:text-accent-foreground"
          }`}
        >
          {added ? "Added to cart ✓" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}
