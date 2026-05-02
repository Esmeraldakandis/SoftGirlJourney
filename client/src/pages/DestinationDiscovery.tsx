import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SurveyChat } from "@/components/SurveyChat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Search, 
  MapPin, 
  Cloud, 
  Thermometer, 
  Wind, 
  Droplets,
  Hotel,
  Star,
  Calendar,
  Image,
  MessageSquare,
  Heart,
  AlertTriangle,
  ExternalLink
} from "lucide-react";

interface WeatherData {
  destination: string;
  current: {
    temperature: number;
    conditions: string;
    humidity: number;
    windSpeed: number;
  };
  forecast: Array<{
    date: string;
    high: number;
    low: number;
    conditions: string;
  }>;
  alerts?: Array<{
    event: string;
    headline: string;
    severity: string;
  }>;
}

interface HotelData {
  name: string;
  description?: string;
  price?: string;
  rating?: number;
  reviews?: number;
  amenities?: string[];
  images?: Array<{ thumbnail: string; original_image: string }>;
  link?: string;
  type?: string;
}

interface ImageData {
  title: string;
  thumbnail: string;
  original: string;
  source: string;
}

interface EventData {
  title: string;
  date?: string;
  venue?: string;
  link?: string;
  thumbnail?: string;
}

interface ReviewData {
  title: string;
  rating?: number;
  reviews?: string;
  type?: string;
  link?: string;
  thumbnail?: string;
}

export default function DestinationDiscovery() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDestination, setActiveDestination] = useState("");

  useEffect(() => {
    document.title = "Discover Destinations — Live Weather, Hotels & Events | Soft Girl Travels";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); (meta as HTMLMetaElement).name = "description"; document.head.appendChild(meta); }
    meta.setAttribute("content", "Search any destination and instantly see live weather, hotel options, upcoming events, and stunning photos. Plan your dream trip with Soft Girl Travels.");
  }, []);

  const { data: weatherData, isLoading: weatherLoading } = useQuery<WeatherData>({
    queryKey: ['/api/weather', activeDestination],
    enabled: !!activeDestination,
  });

  const { data: hotelsData, isLoading: hotelsLoading } = useQuery<{ hotels: HotelData[] }>({
    queryKey: ['/api/search/hotels', activeDestination],
    enabled: !!activeDestination,
  });

  const { data: imagesData, isLoading: imagesLoading } = useQuery<{ images: ImageData[] }>({
    queryKey: ['/api/search/images', activeDestination],
    enabled: !!activeDestination,
  });

  const { data: eventsData, isLoading: eventsLoading } = useQuery<{ events: EventData[] }>({
    queryKey: ['/api/search/events', activeDestination],
    enabled: !!activeDestination,
  });

  const { data: reviewsData, isLoading: reviewsLoading } = useQuery<{ results: ReviewData[] }>({
    queryKey: ['/api/search/tripadvisor', activeDestination],
    enabled: !!activeDestination,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveDestination(searchQuery.trim());
    }
  };

  const popularDestinations = ["Maui", "Aruba", "Sedona", "Rio de Janeiro", "Asheville"];

  const isLoading = weatherLoading || hotelsLoading || imagesLoading || eventsLoading || reviewsLoading;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20">
        <section className="relative py-16 bg-gradient-to-br from-primary/20 via-primary/10 to-background">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto">
              <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Discover Your Dream Destination
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Explore real-time weather, hotels, events, and reviews for any destination
              </p>
              
              <form onSubmit={handleSearch} className="flex gap-2 max-w-xl mx-auto">
                <div className="relative flex-1">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search any destination..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-destination-search"
                  />
                </div>
                <Button type="submit" data-testid="button-search-destination">
                  <Search className="w-4 h-4 mr-2" />
                  Explore
                </Button>
              </form>

              <div className="flex flex-wrap justify-center gap-2 mt-6">
                <span className="text-sm text-muted-foreground">Popular:</span>
                {popularDestinations.map((dest) => (
                  <Badge
                    key={dest}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => {
                      setSearchQuery(dest);
                      setActiveDestination(dest);
                    }}
                    data-testid={`badge-destination-${dest.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {dest}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </section>

        {activeDestination && (
          <section className="py-12">
            <div className="container mx-auto px-4">
              <h2 className="text-3xl font-bold mb-8 flex items-center gap-2">
                <MapPin className="w-8 h-8 text-primary" />
                {activeDestination}
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1">
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <Cloud className="w-5 h-5 text-primary" />
                      Live Weather
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {weatherLoading ? (
                      <div className="space-y-3">
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-8 w-3/4" />
                        <Skeleton className="h-8 w-1/2" />
                      </div>
                    ) : weatherData?.current ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="text-4xl font-bold text-primary">
                            {weatherData.current.temperature}°F
                          </div>
                          <div className="text-muted-foreground">
                            {weatherData.current.conditions}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="flex items-center gap-2">
                            <Droplets className="w-4 h-4 text-blue-500" />
                            <span>Humidity: {weatherData.current.humidity}%</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Wind className="w-4 h-4 text-gray-500" />
                            <span>Wind: {weatherData.current.windSpeed} mph</span>
                          </div>
                        </div>
                        
                        {weatherData.alerts && weatherData.alerts.length > 0 && (
                          <div className="mt-4 p-3 bg-destructive/10 rounded-md">
                            <div className="flex items-center gap-2 text-destructive font-medium mb-1">
                              <AlertTriangle className="w-4 h-4" />
                              Weather Alert
                            </div>
                            <p className="text-sm">{weatherData.alerts[0].headline}</p>
                          </div>
                        )}
                        
                        {weatherData.forecast && (
                          <div className="mt-4">
                            <div className="text-sm font-medium mb-2">Forecast</div>
                            <div className="space-y-2">
                              {weatherData.forecast.slice(0, 3).map((day, i) => (
                                <div key={i} className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">{day.date}</span>
                                  <span>{day.high}° / {day.low}°</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">Weather data unavailable</p>
                    )}
                  </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <Image className="w-5 h-5 text-primary" />
                      Destination Gallery
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {imagesLoading ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {[...Array(8)].map((_, i) => (
                          <Skeleton key={i} className="aspect-square" />
                        ))}
                      </div>
                    ) : imagesData?.images && imagesData.images.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {imagesData.images.slice(0, 8).map((img, i) => (
                          <div
                            key={i}
                            className="aspect-square rounded-md overflow-hidden group relative"
                          >
                            <img
                              src={img.thumbnail}
                              alt={img.title}
                              className="w-full h-full object-cover transition-transform group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                              <span className="text-white text-xs truncate">{img.title}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No images available</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="mt-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <Hotel className="w-5 h-5 text-primary" />
                      Hotels & Accommodations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {hotelsLoading ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="space-y-2">
                            <Skeleton className="h-32 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                          </div>
                        ))}
                      </div>
                    ) : hotelsData?.hotels && hotelsData.hotels.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {hotelsData.hotels.slice(0, 8).map((hotel, i) => (
                          <div
                            key={i}
                            className="border rounded-md overflow-hidden hover-elevate"
                          >
                            {hotel.images?.[0] && (
                              <img
                                src={hotel.images[0].thumbnail}
                                alt={hotel.name}
                                className="w-full h-32 object-cover"
                              />
                            )}
                            <div className="p-3">
                              <h4 className="font-medium text-sm truncate">{hotel.name}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                {hotel.rating && (
                                  <div className="flex items-center gap-1 text-sm">
                                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                                    <span>{hotel.rating}</span>
                                  </div>
                                )}
                                {hotel.reviews && (
                                  <span className="text-xs text-muted-foreground">
                                    ({hotel.reviews} reviews)
                                  </span>
                                )}
                              </div>
                              {hotel.price && (
                                <div className="text-primary font-semibold mt-2">
                                  {hotel.price}/night
                                </div>
                              )}
                              {hotel.amenities && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {hotel.amenities.slice(0, 3).map((a, j) => (
                                    <Badge key={j} variant="outline" className="text-xs">
                                      {a}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              {hotel.link && (
                                <a
                                  href={hotel.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-primary flex items-center gap-1 mt-2"
                                >
                                  View <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No hotels found</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary" />
                      Upcoming Events
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {eventsLoading ? (
                      <div className="space-y-3">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="flex gap-3">
                            <Skeleton className="w-16 h-16 rounded" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-4 w-3/4" />
                              <Skeleton className="h-3 w-1/2" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : eventsData?.events && eventsData.events.length > 0 ? (
                      <div className="space-y-3">
                        {eventsData.events.slice(0, 5).map((event, i) => (
                          <div
                            key={i}
                            className="flex gap-3 p-2 rounded-md hover-elevate"
                          >
                            {event.thumbnail && (
                              <img
                                src={event.thumbnail}
                                alt={event.title}
                                className="w-16 h-16 rounded object-cover"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm truncate">{event.title}</h4>
                              {event.date && (
                                <p className="text-xs text-muted-foreground">{event.date}</p>
                              )}
                              {event.venue && (
                                <p className="text-xs text-muted-foreground truncate">{event.venue}</p>
                              )}
                              {event.link && (
                                <a
                                  href={event.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-primary"
                                >
                                  More info
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No upcoming events found</p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-primary" />
                      Traveler Reviews
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {reviewsLoading ? (
                      <div className="space-y-3">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="flex gap-3">
                            <Skeleton className="w-12 h-12 rounded" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-4 w-3/4" />
                              <Skeleton className="h-3 w-1/2" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : reviewsData?.results && reviewsData.results.length > 0 ? (
                      <div className="space-y-3">
                        {reviewsData.results.slice(0, 5).map((review, i) => (
                          <div
                            key={i}
                            className="flex gap-3 p-2 rounded-md hover-elevate"
                          >
                            {review.thumbnail && (
                              <img
                                src={review.thumbnail}
                                alt={review.title}
                                className="w-12 h-12 rounded object-cover"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm truncate">{review.title}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                {review.rating && (
                                  <div className="flex items-center gap-1">
                                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                                    <span className="text-xs">{review.rating}</span>
                                  </div>
                                )}
                                {review.reviews && (
                                  <span className="text-xs text-muted-foreground">
                                    {review.reviews}
                                  </span>
                                )}
                                {review.type && (
                                  <Badge variant="outline" className="text-xs">
                                    {review.type}
                                  </Badge>
                                )}
                              </div>
                              {review.link && (
                                <a
                                  href={review.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-primary"
                                >
                                  Read reviews
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No reviews found</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="mt-8 text-center">
                <p className="text-muted-foreground mb-4">
                  Ready to plan your trip to {activeDestination}?
                </p>
                <Button size="lg" data-testid="button-plan-trip">
                  <Heart className="w-4 h-4 mr-2" />
                  Start Planning with Yul
                </Button>
              </div>
            </div>
          </section>
        )}

        {!activeDestination && (
          <section className="py-16">
            <div className="container mx-auto px-4 text-center">
              <h2 className="text-2xl font-bold mb-8">Start Your Adventure</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Search for any destination above to see live weather conditions, hotel options,
                upcoming events, beautiful photos, and traveler reviews - all in real-time!
              </p>
            </div>
          </section>
        )}
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
