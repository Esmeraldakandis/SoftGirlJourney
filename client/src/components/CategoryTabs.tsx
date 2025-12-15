import { Button } from "@/components/ui/button";
import type { TourCategory } from "@shared/schema";
import { Palmtree, Mountain, Building2, TreePine, Globe } from "lucide-react";

interface CategoryTabsProps {
  activeCategory: TourCategory;
  onCategoryChange: (category: TourCategory) => void;
}

const categories: { value: TourCategory; label: string; icon: typeof Globe }[] = [
  { value: "all", label: "All Destinations", icon: Globe },
  { value: "beach", label: "Beach", icon: Palmtree },
  { value: "mountain", label: "Mountain", icon: Mountain },
  { value: "city", label: "City", icon: Building2 },
  { value: "forest", label: "Forest", icon: TreePine },
];

export function CategoryTabs({ activeCategory, onCategoryChange }: CategoryTabsProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
      {categories.map((category) => {
        const Icon = category.icon;
        const isActive = activeCategory === category.value;
        return (
          <Button
            key={category.value}
            variant={isActive ? "default" : "secondary"}
            className="gap-2"
            onClick={() => onCategoryChange(category.value)}
            data-testid={`button-category-${category.value}`}
          >
            <Icon className="w-4 h-4" />
            {category.label}
          </Button>
        );
      })}
    </div>
  );
}
