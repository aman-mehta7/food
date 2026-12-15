import type { Metadata } from "next";
import { menuItems } from "@/lib/data/menu";
import { FoodCard } from "@/components/food/FoodCard";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "Menu",
};

const categoryOrder: Category[] = [
  "burgers",
  "pizza",
  "bowls",
  "sides",
  "drinks",
  "desserts",
];

export default function MenuPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-tight text-foreground">
        Menu
      </h1>
      <p className="mt-3 max-w-md text-muted">
        Mock catalog for the foundation. Add-to-cart actions come next.
      </p>

      <div className="mt-12 space-y-12">
        {categoryOrder.map((category) => {
          const items = menuItems.filter((item) => item.category === category);
          if (items.length === 0) return null;

          return (
            <section key={category} id={category} className="scroll-mt-24">
              <h2 className="font-[family-name:var(--font-display)] text-2xl capitalize text-foreground">
                {category}
              </h2>
              <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((item, idx) => (
                  <FoodCard key={item.id} item={item} index={idx} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
