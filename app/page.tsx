import { getFeaturedItems } from "@/lib/data/menu";
import { FoodCard } from "@/components/food/FoodCard";
import { Hero } from "@/components/home/Hero";

export default function HomePage() {
  const featured = getFeaturedItems();

  return (
    <>
      <Hero />

      <div className="mx-auto max-w-5xl px-6 py-16">
        <section>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-foreground">
            Featured
          </h2>
          <div className="mt-4">
            {featured.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
