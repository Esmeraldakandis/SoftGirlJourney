import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import type { GalleryImage } from "@shared/schema";
import { Camera } from "lucide-react";

const FILTER_TABS = [
  { value: "all", label: "All" },
  { value: "beach", label: "Beach" },
  { value: "mountain", label: "Mountain" },
  { value: "desert", label: "Desert" },
  { value: "city", label: "City" },
  { value: "wellness", label: "Wellness" },
  { value: "cultural", label: "Cultural" },
];

export function GallerySection() {
  const [activeFilter, setActiveFilter] = useState("all");

  const { data: galleryImages = [], isLoading } = useQuery<GalleryImage[]>({
    queryKey: ['/api/gallery'],
  });

  const filtered = useMemo(() => {
    if (activeFilter === "all") return galleryImages;
    return galleryImages.filter(img => img.category === activeFilter);
  }, [galleryImages, activeFilter]);

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Camera className="w-4 h-4" />
            <span className="text-sm font-medium">Photo Gallery</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-section-title-gallery">
            Capture the Moments
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Browse through stunning moments captured by our travelers around the world. Let these images inspire your next adventure.
          </p>
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {FILTER_TABS.map(tab => (
            <button
              key={tab.value}
              onClick={() => setActiveFilter(tab.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
                activeFilter === tab.value
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
              }`}
              data-testid={`button-gallery-filter-${tab.value}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(12)].map((_, i) => {
              const isLarge = i === 0 || i === 5;
              return (
                <Skeleton
                  key={i}
                  className={`rounded-lg ${isLarge ? "col-span-2 row-span-2 h-[300px]" : "h-48"}`}
                />
              );
            })}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Camera className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>No photos in this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((image, index) => {
              const isLarge = index === 0 || index === 5;
              return (
                <div
                  key={image.id}
                  className={`relative overflow-hidden rounded-lg group animate-scale-in ${
                    isLarge ? "col-span-2 row-span-2" : ""
                  }`}
                  style={{ animationDelay: `${index * 50}ms`, opacity: 0 }}
                  data-testid={`gallery-image-${image.id}`}
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    className={`w-full object-cover transition-transform duration-500 group-hover:scale-110 ${
                      isLarge ? "h-full min-h-[300px]" : "h-48"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-4 left-4 right-4">
                      <p className="text-white font-medium text-sm">{image.alt}</p>
                      <p className="text-white/70 text-xs capitalize">{image.category}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
