import { useQuery } from "@tanstack/react-query";
import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Download, MapPin, Clock, DollarSign, Users, Plane, Hotel, Utensils, Camera, Car, Heart } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isWithinInterval, parseISO } from "date-fns";
import { ClientTrip, TripDay, TripActivity } from "@shared/schema";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

type TripWithDetails = ClientTrip & { 
  days?: (TripDay & { activities?: TripActivity[] })[];
  client?: { name: string; email: string };
};

const STATUS_COLORS: Record<string, string> = {
  planning: "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30",
  confirmed: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  completed: "bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/30",
  cancelled: "bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/30",
};

const STATUS_DOT_COLORS: Record<string, string> = {
  planning: "bg-amber-500",
  confirmed: "bg-emerald-500",
  completed: "bg-blue-500",
  cancelled: "bg-red-500",
};

const CATEGORY_ICONS: Record<string, typeof Plane> = {
  flight: Plane,
  hotel: Hotel,
  dining: Utensils,
  activity: Camera,
  transport: Car,
  other: Clock,
};

function generateICS(trip: TripWithDetails): string {
  const formatICSDate = (date: Date) => {
    return format(date, "yyyyMMdd");
  };

  let icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Soft Girl Travels//Trip Calendar//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:${trip.name}
X-WR-TIMEZONE:UTC
`;

  if (trip.startDate && trip.endDate) {
    const startDate = new Date(trip.startDate);
    const endDate = new Date(trip.endDate);
    
    icsContent += `BEGIN:VEVENT
UID:trip-${trip.id}@softgirltravels.com
DTSTAMP:${format(new Date(), "yyyyMMdd'T'HHmmss'Z'")}
DTSTART;VALUE=DATE:${formatICSDate(startDate)}
DTEND;VALUE=DATE:${formatICSDate(endDate)}
SUMMARY:${trip.name} - ${trip.destination}
DESCRIPTION:Your Soft Girl Travels adventure to ${trip.destination}!\\n\\nStatus: ${trip.status}\\nBudget: $${trip.totalBudget?.toLocaleString() || "TBD"}
LOCATION:${trip.destination}
STATUS:${trip.status === "confirmed" ? "CONFIRMED" : "TENTATIVE"}
END:VEVENT
`;
  }

  if (trip.days) {
    trip.days.forEach((day) => {
      if (day.date) {
        const dayDate = new Date(day.date);
        
        day.activities?.forEach((activity) => {
          icsContent += `BEGIN:VEVENT
UID:activity-${activity.id}@softgirltravels.com
DTSTAMP:${format(new Date(), "yyyyMMdd'T'HHmmss'Z'")}
DTSTART;VALUE=DATE:${formatICSDate(dayDate)}
DTEND;VALUE=DATE:${formatICSDate(dayDate)}
SUMMARY:${activity.title}
DESCRIPTION:${activity.description || ""}\\n\\nCategory: ${activity.category || "other"}\\nCost: $${activity.cost || 0}\\nBooked: ${activity.isBooked ? "Yes" : "No"}
LOCATION:${activity.location || trip.destination}
END:VEVENT
`;
        });
      }
    });
  }

  icsContent += "END:VCALENDAR";
  return icsContent;
}

function downloadICS(trip: TripWithDetails) {
  const icsContent = generateICS(trip);
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${trip.name.replace(/\s+/g, "-").toLowerCase()}-itinerary.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTrip, setSelectedTrip] = useState<TripWithDetails | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    document.title = "Trip Calendar — Upcoming Adventures | Soft Girl Travels";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); (meta as HTMLMetaElement).name = "description"; document.head.appendChild(meta); }
    meta.setAttribute("content", "View all your upcoming trips in a beautiful month calendar. Click any trip to see your full day-by-day itinerary and export to your personal calendar.");
  }, []);

  const { data: trips, isLoading } = useQuery<TripWithDetails[]>({
    queryKey: ["/api/admin/trips", "enriched"],
    queryFn: async () => {
      const response = await fetch("/api/admin/trips?enriched=true", {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to fetch trips");
      }
      return response.json();
    },
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const startDayOfWeek = monthStart.getDay();
  const paddingDays = Array(startDayOfWeek).fill(null);

  const tripsInMonth = useMemo(() => {
    if (!trips) return [];
    return trips.filter((trip) => {
      if (!trip.startDate && !trip.endDate) return false;
      const start = trip.startDate ? new Date(trip.startDate) : null;
      const end = trip.endDate ? new Date(trip.endDate) : null;
      
      if (start && end) {
        return (
          isWithinInterval(monthStart, { start, end }) ||
          isWithinInterval(monthEnd, { start, end }) ||
          (start >= monthStart && start <= monthEnd) ||
          (end >= monthStart && end <= monthEnd)
        );
      }
      if (start) return isSameMonth(start, currentDate);
      if (end) return isSameMonth(end, currentDate);
      return false;
    });
  }, [trips, currentDate, monthStart, monthEnd]);

  const getTripsForDay = (day: Date) => {
    if (!trips) return [];
    return trips.filter((trip) => {
      if (!trip.startDate && !trip.endDate) return false;
      const start = trip.startDate ? new Date(trip.startDate) : null;
      const end = trip.endDate ? new Date(trip.endDate) : null;
      
      if (start && end) {
        return isWithinInterval(day, { start, end });
      }
      if (start) return isSameDay(start, day);
      if (end) return isSameDay(end, day);
      return false;
    });
  };

  const handleTripClick = (trip: TripWithDetails) => {
    setSelectedTrip(trip);
    setDetailsOpen(true);
  };

  const totalBudget = tripsInMonth.reduce((sum, trip) => sum + (trip.totalBudget || 0), 0);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-md">
                <CalendarIcon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Trip Calendar</h1>
                <p className="text-muted-foreground text-sm">View and manage your travel adventures</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentDate(subMonths(currentDate, 1))}
                data-testid="button-prev-month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => setCurrentDate(new Date())}
                data-testid="button-today"
              >
                Today
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentDate(addMonths(currentDate, 1))}
                data-testid="button-next-month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-md">
                  <Plane className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{tripsInMonth.length}</p>
                  <p className="text-sm text-muted-foreground">Trips This Month</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-md">
                  <Heart className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {tripsInMonth.filter((t) => t.status === "confirmed").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Confirmed</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 bg-amber-500/10 rounded-md">
                  <Clock className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {tripsInMonth.filter((t) => t.status === "planning").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Planning</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-md">
                  <DollarSign className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">${totalBudget.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Total Budget</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">{format(currentDate, "MMMM yyyy")}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : (
                <div className="grid grid-cols-7 gap-px bg-border rounded-md overflow-hidden">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div
                      key={day}
                      className="bg-muted/50 p-2 text-center text-sm font-medium text-muted-foreground"
                    >
                      {day}
                    </div>
                  ))}
                  
                  {paddingDays.map((_, index) => (
                    <div key={`padding-${index}`} className="bg-background p-2 min-h-[100px]" />
                  ))}
                  
                  {daysInMonth.map((day) => {
                    const dayTrips = getTripsForDay(day);
                    const isToday = isSameDay(day, new Date());
                    
                    return (
                      <div
                        key={day.toISOString()}
                        className={`bg-background p-2 min-h-[100px] border-t border-border ${
                          isToday ? "ring-2 ring-primary ring-inset" : ""
                        }`}
                        data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
                      >
                        <div className={`text-sm mb-1 ${isToday ? "font-bold text-primary" : "text-muted-foreground"}`}>
                          {format(day, "d")}
                        </div>
                        <div className="space-y-1">
                          {dayTrips.slice(0, 3).map((trip) => (
                            <button
                              key={trip.id}
                              onClick={() => handleTripClick(trip)}
                              className={`w-full text-left text-xs p-1 rounded border truncate hover-elevate ${STATUS_COLORS[trip.status]}`}
                              data-testid={`trip-event-${trip.id}`}
                            >
                              <span className="flex items-center gap-1">
                                <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT_COLORS[trip.status]}`} />
                                {trip.destination}
                              </span>
                            </button>
                          ))}
                          {dayTrips.length > 3 && (
                            <div className="text-xs text-muted-foreground text-center">
                              +{dayTrips.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {tripsInMonth.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Trips This Month
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {tripsInMonth.map((trip) => (
                    <Card
                      key={trip.id}
                      className="hover-elevate cursor-pointer"
                      onClick={() => handleTripClick(trip)}
                      data-testid={`trip-card-${trip.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <h3 className="font-semibold truncate">{trip.name}</h3>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {trip.destination}
                            </p>
                          </div>
                          <Badge className={STATUS_COLORS[trip.status]} variant="outline">
                            {trip.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {trip.startDate && (
                            <span className="flex items-center gap-1">
                              <CalendarIcon className="h-3 w-3" />
                              {format(new Date(trip.startDate), "MMM d")}
                              {trip.endDate && ` - ${format(new Date(trip.endDate), "MMM d")}`}
                            </span>
                          )}
                          {trip.totalBudget && (
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              {trip.totalBudget.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${STATUS_DOT_COLORS.planning}`} />
              Planning
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${STATUS_DOT_COLORS.confirmed}`} />
              Confirmed
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${STATUS_DOT_COLORS.completed}`} />
              Completed
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${STATUS_DOT_COLORS.cancelled}`} />
              Cancelled
            </div>
          </div>
        </div>
      </main>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              {selectedTrip?.name}
            </DialogTitle>
          </DialogHeader>
          {selectedTrip && (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-4 pr-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={STATUS_COLORS[selectedTrip.status]} variant="outline">
                    {selectedTrip.status}
                  </Badge>
                  <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {selectedTrip.destination}
                  </span>
                  {selectedTrip.startDate && (
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <CalendarIcon className="h-3 w-3" />
                      {format(new Date(selectedTrip.startDate), "MMM d, yyyy")}
                      {selectedTrip.endDate && ` - ${format(new Date(selectedTrip.endDate), "MMM d, yyyy")}`}
                    </span>
                  )}
                </div>

                {selectedTrip.totalBudget && (
                  <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
                    <DollarSign className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold">${selectedTrip.totalBudget.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">Total Budget</p>
                    </div>
                  </div>
                )}

                {selectedTrip.notes && (
                  <div className="p-3 bg-muted/30 rounded-md">
                    <p className="text-sm">{selectedTrip.notes}</p>
                  </div>
                )}

                {selectedTrip.days && selectedTrip.days.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4" />
                      Itinerary ({selectedTrip.days.length} days)
                    </h4>
                    {selectedTrip.days
                      .sort((a, b) => a.dayNumber - b.dayNumber)
                      .map((day) => (
                        <div key={day.id} className="border rounded-md p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary">Day {day.dayNumber}</Badge>
                            <span className="font-medium">{day.title}</span>
                            {day.date && (
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(day.date), "MMM d")}
                              </span>
                            )}
                          </div>
                          {day.activities && day.activities.length > 0 && (
                            <div className="space-y-2 ml-4">
                              {day.activities.map((activity) => {
                                const IconComponent = CATEGORY_ICONS[activity.category || "other"] || Clock;
                                return (
                                  <div key={activity.id} className="flex items-center gap-2 text-sm">
                                    <IconComponent className="h-3 w-3 text-muted-foreground" />
                                    <span>{activity.title}</span>
                                    {activity.time && (
                                      <span className="text-muted-foreground">@ {activity.time}</span>
                                    )}
                                    {activity.cost && (
                                      <Badge variant="outline" className="text-xs">
                                        ${activity.cost}
                                      </Badge>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={() => downloadICS(selectedTrip)}
                    className="flex items-center gap-2"
                    data-testid="button-download-ics"
                  >
                    <Download className="h-4 w-4" />
                    Download to Calendar
                  </Button>
                  <Button variant="outline" asChild>
                    <a href="/admin" data-testid="link-manage-trip">
                      Manage Trip
                    </a>
                  </Button>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
