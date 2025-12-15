import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { TourCard } from "./TourCard";
import { TourCardSkeleton } from "./TourCardSkeleton";
import { CategoryTabs } from "./CategoryTabs";
import type { Tour, TourCategory } from "@shared/schema";
import { Compass } from "lucide-react";

export function ToursSection() {
  const [activeCategory, setActiveCategory] = useState<TourCategory>("all");

  const { data: tours = [], isLoading } = useQuery<Tour[]>({
    queryKey: ['/api/tours'],
  });

  const filteredTours = useMemo(() => {
    if (activeCategory === "all") {
      return tours;
    }
    return tours.filter((tour) => tour.category === activeCategory);
  }, [tours, activeCategory]);

  return (
    <section id="destinations" className="py-20 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Compass className="w-4 h-4" />
            <span className="text-sm font-medium">Popular Destinations</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-section-title-destinations">
            Explore Exotic Destinations
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Embark on a journey to far-flung corners of the globe. From the bustling streets of Tokyo to the serene beaches of Bali, our curated selection of exotic destinations offers unforgettable experiences.
          </p>
        </div>

        <CategoryTabs
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <TourCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTours.map((tour, index) => (
              <div
                key={tour.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms`, opacity: 0 }}
              >
                <TourCard tour={tour} />
              </div>
            ))}
          </div>
        )}

        {!isLoading && filteredTours.length === 0 && (
          <div className="text-center py-16 animate-fade-in-up">
            <p className="text-muted-foreground text-lg">
              No destinations found in this category. Check back soon!
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
