import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, MapPin, Calendar, DollarSign, Plane, Clock, Sparkles } from "lucide-react";
import type { ClientTrip, TripDay, TripActivity, DestinationVideo, Client } from "@shared/schema";
import logoMascot from "@assets/generated_images/soft_girl_mascot_logo.png";

interface TripWithDetails extends ClientTrip {
  days?: (TripDay & { activities?: TripActivity[] })[];
  client?: Client;
  destinationVideo?: DestinationVideo;
}

function formatDate(date: Date | string | null) {
  if (!date) return "TBD";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function getStatusColor(status: string) {
  switch (status) {
    case "confirmed": return "bg-green-500/10 text-green-600 border-green-200";
    case "planning": return "bg-blue-500/10 text-blue-600 border-blue-200";
    case "completed": return "bg-purple-500/10 text-purple-600 border-purple-200";
    default: return "bg-muted text-muted-foreground";
  }
}

export default function ClientPortal() {
  const { tripId } = useParams<{ tripId: string }>();
  
  const { data: trip, isLoading, error } = useQuery<TripWithDetails>({
    queryKey: ['/api/portal/trips', tripId],
    enabled: !!tripId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="h-[40vh] bg-muted animate-pulse" />
        <div className="max-w-4xl mx-auto px-4 -mt-20 relative z-10">
          <Card>
            <CardContent className="p-8">
              <Skeleton className="h-8 w-64 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Trip Not Found</h2>
            <p className="text-muted-foreground">
              This portal link may have expired or the trip doesn't exist.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const videoUrl = trip.destinationVideo?.videoUrl;
  const thumbnailUrl = trip.destinationVideo?.thumbnailUrl;

  return (
    <div className="min-h-screen bg-background">
      <div className="relative h-[50vh] overflow-hidden">
        {videoUrl ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
            poster={thumbnailUrl || undefined}
          >
            <source src={videoUrl} type="video/mp4" />
          </video>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-primary/10" />
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-4xl mx-auto px-4 pb-12 w-full">
            <div className="flex items-center gap-3 mb-4">
              <img 
                src={logoMascot} 
                alt="Soft Girl Travels" 
                className="w-10 h-10 rounded-full border-2 border-white/30"
              />
              <span className="text-white/80 font-medium">Soft Girl Travels</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 flex items-center gap-3">
              {trip.name}
              <Heart className="w-8 h-8 text-primary" />
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-white/90">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                <span>{trip.destination}</span>
              </div>
              <Badge className={`${getStatusColor(trip.status)} border`}>
                {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Travel Dates</p>
                <p className="font-semibold">
                  {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Budget</p>
                <p className="font-semibold">
                  {trip.totalBudget ? `$${trip.totalBudget.toLocaleString()}` : "TBD"}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Plane className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Trip Duration</p>
                <p className="font-semibold">
                  {trip.startDate && trip.endDate 
                    ? `${Math.ceil((new Date(trip.endDate).getTime() - new Date(trip.startDate).getTime()) / (1000 * 60 * 60 * 24))} Days`
                    : "TBD"
                  }
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {trip.notes && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Trip Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">{trip.notes}</p>
            </CardContent>
          </Card>
        )}

        {trip.days && trip.days.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                Your Itinerary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {trip.days.sort((a, b) => a.dayNumber - b.dayNumber).map((day) => (
                <div key={day.id} className="border-l-2 border-primary/30 pl-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="outline" className="text-primary border-primary">
                      Day {day.dayNumber}
                    </Badge>
                    <h3 className="font-semibold">{day.title}</h3>
                  </div>
                  
                  {day.notes && (
                    <p className="text-muted-foreground text-sm mb-3">{day.notes}</p>
                  )}
                  
                  {day.activities && day.activities.length > 0 && (
                    <div className="space-y-2 ml-4">
                      {day.activities.sort((a, b) => {
                        if (!a.time || !b.time) return 0;
                        return a.time.localeCompare(b.time);
                      }).map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                          <Clock className="w-4 h-4 text-muted-foreground mt-1 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="font-medium">{activity.title}</span>
                              {activity.time && (
                                <span className="text-xs text-muted-foreground">{activity.time}</span>
                              )}
                            </div>
                            {activity.location && (
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {activity.location}
                              </p>
                            )}
                            {activity.cost && activity.cost > 0 && (
                              <Badge variant="secondary" className="mt-1 text-xs">
                                ${activity.cost}
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="p-6 text-center">
            <Heart className="w-8 h-8 text-primary mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">Questions About Your Trip?</h3>
            <p className="text-muted-foreground mb-4">
              We're here to make your travel dreams come true!
            </p>
            <Button asChild>
              <a href="mailto:esmeralakandis@soft-girl-living.com">
                Contact Us
              </a>
            </Button>
          </CardContent>
        </Card>

        <div className="text-center py-8 text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-2">
            <img src={logoMascot} alt="Soft Girl Travels" className="w-6 h-6 rounded-full" />
            <span>Soft Girl Travels</span>
          </div>
          <p>Your personalized travel experience awaits</p>
        </div>
      </div>
    </div>
  );
}
