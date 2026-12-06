import type { FoodItem } from "@/lib/types";

type FoodCardProps = {
  item: FoodItem;
};

/** Placeholder card for menu listings — UI polish comes later. */
export function FoodCard({ item }: FoodCardProps) {
  return (
    <article className="border-b border-border py-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-[family-name:var(--font-display)] text-lg text-foreground">
          {item.name}
        </h3>
        <p className="text-sm text-muted">${item.price.toFixed(2)}</p>
      </div>
      <p className="mt-1 text-sm text-muted">{item.description}</p>
    </article>
  );
}
