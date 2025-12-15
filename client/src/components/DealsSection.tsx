import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Deal } from "@shared/schema";
import { Tag, Repeat, Users, Heart } from "lucide-react";

const iconMap = {
  repeat: Repeat,
  users: Users,
  heart: Heart,
};

function DealSkeleton() {
  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        <Skeleton className="w-16 h-16 rounded-full shrink-0" />
        <div className="flex-1">
          <Skeleton className="h-6 w-20 mb-3" />
          <Skeleton className="h-5 w-48 mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    </Card>
  );
}

export function DealsSection() {
  const { data: deals = [], isLoading } = useQuery<Deal[]>({
    queryKey: ['/api/deals'],
  });

  return (
    <section id="deals" className="py-20 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Tag className="w-4 h-4" />
            <span className="text-sm font-medium">Special Offers</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-section-title-deals">
            Exclusive Deals & Discounts
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Unlock exclusive deals and discounts on our curated travel packages. From early bird offers to last-minute deals, we've got something for everyone.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <DealSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {deals.map((deal, index) => {
              const Icon = iconMap[deal.icon as keyof typeof iconMap];
              return (
                <div
                  key={deal.id}
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${index * 150}ms`, opacity: 0 }}
                >
                  <Card
                    className="relative overflow-visible hover-elevate active-elevate-2 transition-all duration-300 p-6 h-full"
                    data-testid={`card-deal-${deal.id}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 shrink-0">
                        <Icon className="w-8 h-8 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary text-primary-foreground text-sm font-bold mb-3">
                          {deal.discount}% OFF
                        </div>
                        <h3 className="text-lg font-semibold mb-2" data-testid={`text-deal-title-${deal.id}`}>
                          {deal.title}
                        </h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {deal.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
