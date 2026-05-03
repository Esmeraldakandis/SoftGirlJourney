import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SurveyChat } from "@/components/SurveyChat";
import type { Tour } from "@shared/schema";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  Users, 
  Check, 
  X, 
  Sparkles,
  Calendar,
  Star,
  Heart,
  Share2
} from "lucide-react";

function TourDetailsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="relative h-[50vh] bg-muted">
        <Skeleton className="w-full h-full" />
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
        <div className="bg-card rounded-md p-8 shadow-lg">
          <Skeleton className="h-10 w-64 mb-4" />
          <Skeleton className="h-6 w-48 mb-8" />
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    </div>
  );
}

export default function TourDetails() {
  const [, params] = useRoute("/tour/:id");
  const tourId = params?.id;

  const { data: tour, isLoading, error } = useQuery<Tour>({
    queryKey: ['/api/tours', tourId],
    enabled: !!tourId,
  });

  useEffect(() => {
    if (tour) {
      document.title = `${tour.name} — Book Now | Soft Girl Travels`;
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) { meta = document.createElement("meta"); (meta as HTMLMetaElement).name = "description"; document.head.appendChild(meta); }
      meta.setAttribute("content", tour.description || `Explore ${tour.name} — a curated travel experience by Soft Girl Travels. Starting from $${tour.price}. Book your dream trip today.`);
    } else {
      document.title = "Tour Details | Soft Girl Travels";
    }
  }, [tour]);

  if (isLoading) {
    return <TourDetailsSkeleton />;
  }

  if (error || !tour) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Tour not found</h2>
          <p className="text-muted-foreground mb-6">Sorry, we couldn't find the tour you're looking for.</p>
          <Link href="/">
            <Button data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: tour.name, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="relative h-[60vh] min-h-[420px] mt-16">
        <img
          src={tour.image}
          alt={tour.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />

        <div className="absolute top-4 left-4 z-10">
          <Link href="/">
            <Button variant="outline" size="sm" className="bg-black/20 backdrop-blur-sm border-white/20 text-white hover:bg-black/40" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              All Tours
            </Button>
          </Link>
        </div>

        <div className="absolute top-4 right-4 z-10">
          <Button variant="outline" size="icon" className="bg-black/20 backdrop-blur-sm border-white/20 text-white hover:bg-black/40" onClick={handleShare} data-testid="button-share-tour">
            <Share2 className="w-4 h-4" />
          </Button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-primary text-primary-foreground border-0" data-testid="badge-tour-category">
                {tour.category}
              </Badge>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                ))}
                <span className="text-white/80 text-sm ml-1">4.8</span>
              </div>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold mb-2 drop-shadow-lg" data-testid="text-tour-name">{tour.name}</h1>
            <div className="flex items-center gap-2 text-white/90 text-lg">
              <MapPin className="w-5 h-5" />
              <span data-testid="text-tour-location">{tour.location}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 relative z-10 pb-16">
        <Card className="shadow-lg">
          <CardContent className="p-8">
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-md">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-semibold" data-testid="text-tour-duration">{tour.duration}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-md">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Group Size</p>
                  <p className="font-semibold" data-testid="text-tour-group">Max {tour.maxPeople} People</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-md">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold">$</span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">From</p>
                  <p className="font-semibold text-xl text-primary" data-testid="text-tour-price">${tour.price.toLocaleString()}</p>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">About This Tour</h2>
              <p className="text-muted-foreground leading-relaxed" data-testid="text-tour-description">
                {tour.description}
              </p>
            </div>

            {tour.highlights && tour.highlights.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-primary" />
                  Tour Highlights
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {tour.highlights.map((highlight, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-primary/5 rounded-md">
                      <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <span>{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tour.itinerary && tour.itinerary.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-primary" />
                  Day-by-Day Itinerary
                </h2>
                <div className="space-y-4">
                  {tour.itinerary.map((day) => (
                    <div key={day.day} className="border-l-2 border-primary/30 pl-6 pb-4">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                          {day.day}
                        </span>
                        <h3 className="font-semibold text-lg">{day.title}</h3>
                      </div>
                      <p className="text-muted-foreground">{day.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              {tour.inclusions && tour.inclusions.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-500" />
                    What's Included
                  </h3>
                  <ul className="space-y-2">
                    {tour.inclusions.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-muted-foreground">
                        <Check className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {tour.exclusions && tour.exclusions.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <X className="w-5 h-5 text-red-400" />
                    What's Not Included
                  </h3>
                  <ul className="space-y-2">
                    {tour.exclusions.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-muted-foreground">
                        <X className="w-4 h-4 text-red-400 mt-1 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t">
              <Link href={`/book/${tour.id}`} className="flex-1">
                <Button size="lg" className="w-full" data-testid="button-book-now">
                  <Heart className="w-4 h-4 mr-2" />
                  Book This Tour
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" data-testid="button-inquire">
                  Inquire About This Trip
                </Button>
              </Link>
              <Link href="/">
                <Button size="lg" variant="ghost" data-testid="button-view-more">
                  View More Tours
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Soft CTA card */}
        <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-rose-100/40 dark:from-primary/20 dark:to-rose-950/30 border border-primary/15 text-center">
          <Heart className="w-8 h-8 text-primary mx-auto mb-3 fill-primary/20" />
          <h3 className="font-bold text-lg mb-1">Have questions about this tour?</h3>
          <p className="text-muted-foreground text-sm mb-4 max-w-md mx-auto">
            Chat with Yul for instant answers, or reach out to Esmeralda directly to customize any aspect of this trip to your needs.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/contact">
              <Button variant="default" size="sm" data-testid="button-contact-about-tour">
                Message Esmeralda
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <Footer />
      <SurveyChat />
    </div>
  );
}
