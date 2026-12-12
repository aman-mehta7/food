import { getFeaturedItems } from "@/lib/data/menu";
import { FoodCard } from "@/components/food/FoodCard";
import { Hero } from "@/components/home/Hero";
import { WavyBanner } from "@/components/home/WavyBanner";

export default function HomePage() {
  const featured = getFeaturedItems();

  return (
    <>
      <Hero />
      <WavyBanner />

      <div className="mx-auto max-w-6xl px-6 pt-6 pb-16 sm:pt-8">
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
