import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { TourCategory } from "@shared/schema";
import { Palmtree, Mountain, Building2, TreePine, Globe, Landmark, Stethoscope, Lock } from "lucide-react";

interface CategoryTabsProps {
  activeCategory: TourCategory;
  onCategoryChange: (category: TourCategory) => void;
}

const categories: { value: TourCategory; label: string; icon: typeof Globe; comingSoon?: boolean }[] = [
  { value: "all", label: "All Destinations", icon: Globe },
  { value: "beach", label: "Beach", icon: Palmtree },
  { value: "mountain", label: "Mountain", icon: Mountain },
  { value: "city", label: "City", icon: Building2 },
  { value: "forest", label: "Forest", icon: TreePine },
  { value: "cultural", label: "Cultural Tours", icon: Landmark, comingSoon: true },
  { value: "medical", label: "Medical Trips", icon: Stethoscope, comingSoon: true },
];

export function CategoryTabs({ activeCategory, onCategoryChange }: CategoryTabsProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
      {categories.map((category) => {
        const Icon = category.icon;
        const isActive = activeCategory === category.value;
        return (
          <div key={category.value} className="relative">
            <Button
              variant={isActive ? "default" : "secondary"}
              className={`gap-2 ${category.comingSoon ? 'opacity-70 cursor-not-allowed' : ''}`}
              onClick={() => !category.comingSoon && onCategoryChange(category.value)}
              disabled={category.comingSoon}
              data-testid={`button-category-${category.value}`}
            >
              <Icon className="w-4 h-4" />
              {category.label}
              {category.comingSoon && (
                <Lock className="w-3 h-3 ml-1" />
              )}
            </Button>
            {category.comingSoon && (
              <Badge 
                variant="outline" 
                className="absolute -top-2 -right-2 text-[10px] px-1 py-0 bg-background border-primary text-primary"
              >
                Soon
              </Badge>
            )}
          </div>
        );
      })}
    </div>
  );
}
