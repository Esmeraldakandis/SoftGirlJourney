import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Service } from "@shared/schema";
import { Briefcase, Lock, Heart, Sparkles, MapPin } from "lucide-react";
import { useChatContext } from "@/lib/chatContext";

function ServiceSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="w-full h-56" />
      <div className="p-6">
        <Skeleton className="h-6 w-32 mb-3" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </Card>
  );
}

export function ServicesSection() {
  const { data: services = [], isLoading } = useQuery<Service[]>({
    queryKey: ['/api/services'],
  });
  const { openChat } = useChatContext();

  const handleServiceClick = (serviceTitle: string) => {
    if (serviceTitle === "Medical Support") {
      return;
    }
    
    if (serviceTitle === "Honeymoon Planning") {
      openChat("I'm planning my honeymoon and would love your help creating the perfect romantic getaway!");
    } else if (serviceTitle === "Cultural Tours") {
      openChat("I'm interested in cultural tours! I want to explore authentic local experiences and immerse myself in different cultures.");
    }
  };

  const getServiceButton = (title: string) => {
    if (title === "Medical Support") {
      return null;
    }
    
    if (title === "Honeymoon Planning") {
      return (
        <Button 
          className="w-full mt-4 gap-2"
          onClick={() => handleServiceClick(title)}
          data-testid="button-honeymoon-planning"
        >
          <Heart className="h-4 w-4" />
          Plan Your Honeymoon
        </Button>
      );
    }
    
    if (title === "Cultural Tours") {
      return (
        <Button 
          className="w-full mt-4 gap-2"
          variant="secondary"
          onClick={() => handleServiceClick(title)}
          data-testid="button-cultural-tours"
        >
          <MapPin className="h-4 w-4" />
          Explore Cultural Tours
        </Button>
      );
    }
    
    return null;
  };

  return (
    <section id="services" className="py-20 px-4 sm:px-6 lg:px-8 bg-card">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Briefcase className="w-4 h-4" />
            <span className="text-sm font-medium">Our Services</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-section-title-services">
            Journey Solutions
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We manage planning and booking for your adventure. Our services ensure a smooth travel experience from start to finish.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <ServiceSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <div
                key={service.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 150}ms`, opacity: 0 }}
              >
                <Card
                  className="group overflow-visible hover-elevate active-elevate-2 transition-all duration-300 h-full flex flex-col"
                  data-testid={`card-service-${service.id}`}
                >
                  <div className="relative overflow-hidden rounded-t-lg">
                    <img
                      src={service.image}
                      alt={service.title}
                      className={`w-full h-56 object-cover transition-transform duration-500 group-hover:scale-105 ${service.title === "Medical Support" ? "opacity-60" : ""}`}
                    />
                    {service.title === "Medical Support" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Badge variant="secondary" className="gap-1 text-sm">
                          <Lock className="w-3 h-3" />
                          Coming Soon
                        </Badge>
                      </div>
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <h3 className="text-xl font-semibold" data-testid={`text-service-title-${service.id}`}>
                        {service.title}
                      </h3>
                      {service.title === "Medical Support" && (
                        <Lock className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed flex-1">
                      {service.description}
                    </p>
                    {getServiceButton(service.title)}
                  </div>
                </Card>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Card className="inline-block p-6 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
            <div className="flex items-center gap-3 mb-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Want Something Unique?</h3>
            </div>
            <p className="text-muted-foreground text-sm mb-4 max-w-md">
              Let Yul help you create a completely custom trip tailored to your dream destination!
            </p>
            <Button 
              onClick={() => openChat("I want to plan a custom trip! Can you help me explore destinations and create a personalized travel experience?")}
              className="gap-2"
              data-testid="button-custom-trip-service"
            >
              <Heart className="h-4 w-4" />
              Start Your Custom Trip
            </Button>
          </Card>
        </div>
      </div>
    </section>
  );
}
