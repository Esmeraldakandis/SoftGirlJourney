import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Tour } from "@shared/schema";
import { Users, DollarSign, Calendar, ArrowRight, Flame, Star, Heart } from "lucide-react";

interface TourCardProps {
  tour: Tour;
  badge?: "popular" | "bestseller" | "new" | "limited";
}

const BADGE_CONFIG = {
  popular: { label: "🔥 Popular", class: "bg-orange-500 text-white" },
  bestseller: { label: "⭐ Best Value", class: "bg-primary text-primary-foreground" },
  new: { label: "✨ New", class: "bg-purple-500 text-white" },
  limited: { label: "⏰ Limited Spots", class: "bg-red-500 text-white" },
};

// Deterministic badge assignment based on tour ID (so it's consistent)
function getAutoBadge(tour: Tour): "popular" | "bestseller" | "new" | "limited" | undefined {
  const numericId = parseInt(tour.id) || tour.id.charCodeAt(0);
  if (numericId === 1) return "popular";
  if (numericId === 3) return "bestseller";
  if (numericId === 4) return "limited";
  if (numericId === 6) return "new";
  if (numericId === 7) return "popular";
  if (numericId === 8) return "bestseller";
  if (numericId === 9) return "new";
  if (numericId === 10) return "limited";
  return undefined;
}

export function TourCard({ tour, badge }: TourCardProps) {
  const autoBadge = badge ?? getAutoBadge(tour);
  const badgeCfg = autoBadge ? BADGE_CONFIG[autoBadge] : null;

  return (
    <Card
      className="group overflow-hidden hover-elevate active-elevate-2 transition-all duration-300 flex flex-col h-full"
      data-testid={`card-tour-${tour.id}`}
    >
      <Link href={`/tour/${tour.id}`} className="block flex flex-col flex-1">
        {/* Image */}
        <div className="relative overflow-hidden">
          <img
            src={tour.image}
            alt={`${tour.name}, ${tour.location}`}
            className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Gradient overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Top badges row */}
          <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
            {/* Category */}
            <span
              className="px-2.5 py-1 text-xs font-semibold rounded-full bg-white/90 backdrop-blur-sm text-foreground capitalize"
              data-testid={`badge-category-${tour.id}`}
            >
              {tour.category}
            </span>

            {/* Special badge */}
            {badgeCfg && (
              <span
                className={`px-2.5 py-1 text-xs font-bold rounded-full shadow-md ${badgeCfg.class}`}
                data-testid={`badge-special-${tour.id}`}
              >
                {badgeCfg.label}
              </span>
            )}
          </div>

          {/* Wishlist heart */}
          <button
            className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-primary hover:text-white shadow"
            onClick={e => e.preventDefault()}
            aria-label="Save to wishlist"
            data-testid={`button-wishlist-${tour.id}`}
          >
            <Heart className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-1">
          {/* People count */}
          <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>Max {tour.maxPeople} travelers</span>
          </div>

          {/* Name */}
          <h3 className="text-base font-bold mb-0.5 group-hover:text-primary transition-colors leading-tight" data-testid={`text-tour-name-${tour.id}`}>
            {tour.name}
          </h3>
          <p className="text-xs text-muted-foreground mb-2">{tour.location}</p>

          {/* Description */}
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed flex-1">
            {tour.description}
          </p>

          {/* Star rating (static decorative) */}
          <div className="flex items-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-3 h-3 ${i < 4 ? "fill-yellow-400 text-yellow-400" : "fill-muted text-muted-foreground"}`} />
            ))}
            <span className="text-xs text-muted-foreground ml-1">(4.8)</span>
          </div>

          {/* Price + Duration */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-primary" data-testid={`text-price-${tour.id}`}>
                ${tour.price.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground">/person</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              <span>{tour.duration}</span>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full mt-3 group/btn hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
            data-testid={`button-view-details-${tour.id}`}
          >
            View Details
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </div>
      </Link>
    </Card>
  );
}
