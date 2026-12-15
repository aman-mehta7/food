import { getFeaturedItems } from "@/lib/data/menu";
import { FoodCard } from "@/components/food/FoodCard";
import { Hero } from "@/components/home/Hero";
import { WavyBanner } from "@/components/home/WavyBanner";
import { CategorySection } from "@/components/home/CategorySection";

export default function HomePage() {
  const featured = getFeaturedItems();

  return (
    <>
      <Hero />
      <WavyBanner />
      <CategorySection />

        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <section>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                    Chef&apos;s Picks
                  </p>
                  <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-tight text-foreground sm:text-4xl">
                    Featured favorites
                  </h2>
                </div>
                <p className="text-sm text-muted">
                  Most-ordered dishes, freshly made.
                </p>
              </div>
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {featured.map((item, idx) => (
                    <FoodCard key={item.id} item={item} index={idx} />
                  ))}
                </div>
              </section>
            </div>
          </>
          );
}
