import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Tour } from "@shared/schema";
import { Users, DollarSign, Calendar, ArrowRight } from "lucide-react";

interface TourCardProps {
  tour: Tour;
}

export function TourCard({ tour }: TourCardProps) {
  return (
    <Card className="group overflow-visible hover-elevate active-elevate-2 transition-all duration-300" data-testid={`card-tour-${tour.id}`}>
      <Link href={`/tour/${tour.id}`} className="block">
        <div className="relative overflow-hidden rounded-t-lg">
          <img
            src={tour.image}
            alt={`${tour.name}, ${tour.location}`}
            className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 text-xs font-medium rounded-full bg-white/90 backdrop-blur-sm text-foreground capitalize">
              {tour.category}
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
            <Users className="w-4 h-4" />
            <span>Max {tour.maxPeople} People</span>
          </div>

          <h3 className="text-xl font-semibold mb-1" data-testid={`text-tour-name-${tour.id}`}>
            {tour.name}, {tour.location}
          </h3>

          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {tour.description}
          </p>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                <span className="font-semibold text-foreground">${tour.price.toLocaleString()}</span>
                <span>/person</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{tour.duration}</span>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full mt-4 group/btn"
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
