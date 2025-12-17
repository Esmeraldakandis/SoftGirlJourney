import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Clock, Globe, Bell, Mail, Send, Plus, Trash2, CalendarClock, MapPin } from "lucide-react";
import { format, addDays, differenceInDays, isPast } from "date-fns";
import type { ClientTrip, Client, TripReminder } from "@shared/schema";

interface TimezoneInfo {
  destination: string;
  country: string;
  timezone: string;
  latitude: number;
  longitude: number;
}

interface VirtualClockProps {
  trips: (ClientTrip & { client?: Client })[];
}

export function VirtualClock({ trips }: VirtualClockProps) {
  const { toast } = useToast();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedTrip, setSelectedTrip] = useState<string | null>(null);
  const [timezones, setTimezones] = useState<Record<string, TimezoneInfo>>({});
  const [showCreateReminder, setShowCreateReminder] = useState(false);
  const [newReminder, setNewReminder] = useState({
    tripId: "",
    clientId: "",
    reminderType: "email",
    subject: "",
    body: "",
    scheduledAt: "",
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchTimezones = async () => {
      const uniqueDestinations = Array.from(new Set(trips.map(t => t.destination)));
      for (const dest of uniqueDestinations) {
        if (!timezones[dest]) {
          try {
            const response = await fetch(`/api/timezone/${encodeURIComponent(dest)}`);
            if (response.ok) {
              const data = await response.json();
              setTimezones(prev => ({ ...prev, [dest]: data }));
            }
          } catch (error) {
            console.error(`Failed to fetch timezone for ${dest}:`, error);
          }
        }
      }
    };
    if (trips.length > 0) {
      fetchTimezones();
    }
  }, [trips]);

  const { data: reminders = [], isLoading: remindersLoading } = useQuery<TripReminder[]>({
    queryKey: ["/api/admin/reminders"],
  });

  const createReminderMutation = useMutation({
    mutationFn: async (data: typeof newReminder) => {
      return apiRequest("POST", "/api/admin/reminders", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reminders"] });
      setShowCreateReminder(false);
      setNewReminder({
        tripId: "",
        clientId: "",
        reminderType: "email",
        subject: "",
        body: "",
        scheduledAt: "",
      });
      toast({ title: "Reminder created", description: "Your reminder has been scheduled." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to create reminder", variant: "destructive" });
    },
  });

  const sendReminderMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/admin/reminders/${id}/send`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reminders"] });
      toast({ title: "Email sent!", description: "Reminder email has been delivered." });
    },
    onError: (error: any) => {
      toast({ title: "Send failed", description: error.message || "Failed to send reminder", variant: "destructive" });
    },
  });

  const deleteReminderMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/reminders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reminders"] });
      toast({ title: "Deleted", description: "Reminder has been removed." });
    },
  });

  const getDestinationTime = (destination: string) => {
    const tzInfo = timezones[destination];
    if (!tzInfo) return null;
    try {
      return new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
        timeZone: tzInfo.timezone,
      }).format(currentTime);
    } catch {
      return null;
    }
  };

  const getDestinationDate = (destination: string) => {
    const tzInfo = timezones[destination];
    if (!tzInfo) return null;
    try {
      return new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        timeZone: tzInfo.timezone,
      }).format(currentTime);
    } catch {
      return null;
    }
  };

  const upcomingTrips = trips
    .filter(t => t.startDate && !isPast(new Date(t.startDate)))
    .sort((a, b) => new Date(a.startDate!).getTime() - new Date(b.startDate!).getTime());

  const handleCreateReminder = (trip: ClientTrip & { client?: Client }) => {
    if (!trip.client) return;
    setNewReminder({
      tripId: trip.id,
      clientId: trip.clientId,
      reminderType: "email",
      subject: `Your trip to ${trip.destination} is coming up!`,
      body: `Hey ${trip.client.name}!\n\nJust a friendly reminder about your upcoming trip to ${trip.destination}.\n\nSafe travels!\nXOXO,\nEsmeralda @ Soft Girl Travels`,
      scheduledAt: trip.startDate ? format(addDays(new Date(trip.startDate), -1), "yyyy-MM-dd'T'HH:mm") : "",
    });
    setShowCreateReminder(true);
  };

  const tripReminders = (tripId: string) => reminders.filter(r => r.tripId === tripId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-primary/10">
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Virtual Clock & Reminders</h2>
            <p className="text-sm text-muted-foreground">
              Track destination times and manage trip reminders
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-mono font-bold" data-testid="text-local-time">{format(currentTime, "h:mm:ss a")}</p>
          <p className="text-sm text-muted-foreground" data-testid="text-local-date">{format(currentTime, "EEEE, MMMM d, yyyy")}</p>
          <p className="text-xs text-muted-foreground">Your Local Time</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {upcomingTrips.slice(0, 6).map((trip) => {
          const tzInfo = timezones[trip.destination];
          const destTime = getDestinationTime(trip.destination);
          const destDate = getDestinationDate(trip.destination);
          const daysUntil = trip.startDate ? differenceInDays(new Date(trip.startDate), new Date()) : null;
          const tripRemindersList = tripReminders(trip.id);

          return (
            <Card key={trip.id} className="relative overflow-visible" data-testid={`card-trip-clock-${trip.id}`}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base truncate" data-testid={`text-trip-name-${trip.id}`}>{trip.name || trip.destination}</CardTitle>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate" data-testid={`text-trip-destination-${trip.id}`}>{trip.destination}</span>
                    </div>
                  </div>
                  {daysUntil !== null && daysUntil >= 0 && (
                    <Badge variant={daysUntil <= 7 ? "default" : "secondary"} className="shrink-0" data-testid={`badge-days-until-${trip.id}`}>
                      {daysUntil === 0 ? "Today!" : daysUntil === 1 ? "Tomorrow" : `${daysUntil} days`}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {tzInfo && destTime ? (
                  <div className="flex items-center gap-3 p-3 rounded-md bg-muted/50" data-testid={`container-dest-time-${trip.id}`}>
                    <Globe className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-mono text-lg font-semibold" data-testid={`text-dest-time-${trip.id}`}>{destTime}</p>
                      <p className="text-xs text-muted-foreground" data-testid={`text-dest-date-${trip.id}`}>{destDate}</p>
                      <p className="text-xs text-muted-foreground" data-testid={`text-dest-timezone-${trip.id}`}>{tzInfo.timezone}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-3 rounded-md bg-muted/50">
                    <Globe className="w-5 h-5 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground" data-testid={`text-loading-timezone-${trip.id}`}>Loading timezone...</p>
                  </div>
                )}

                {trip.client && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Client: </span>
                    <span className="font-medium" data-testid={`text-client-name-${trip.id}`}>{trip.client.name}</span>
                  </div>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCreateReminder(trip)}
                    disabled={!trip.client}
                    data-testid={`button-create-reminder-${trip.id}`}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Reminder
                  </Button>
                  {tripRemindersList.length > 0 && (
                    <Badge variant="secondary" className="gap-1" data-testid={`badge-reminder-count-${trip.id}`}>
                      <Bell className="w-3 h-3" />
                      {tripRemindersList.length} scheduled
                    </Badge>
                  )}
                </div>

                {tripRemindersList.length > 0 && (
                  <div className="space-y-2 pt-2 border-t">
                    {tripRemindersList.slice(0, 3).map((reminder) => (
                      <div key={reminder.id} className="flex items-center justify-between gap-2 text-xs" data-testid={`row-reminder-${reminder.id}`}>
                        <div className="flex items-center gap-2 min-w-0">
                          <Mail className="w-3 h-3 shrink-0 text-muted-foreground" />
                          <span className="truncate" data-testid={`text-reminder-subject-${reminder.id}`}>{reminder.subject || "Reminder"}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Badge
                            variant={
                              reminder.status === "sent" ? "default" :
                              reminder.status === "failed" ? "destructive" : "secondary"
                            }
                            className="text-xs"
                            data-testid={`badge-reminder-status-${reminder.id}`}
                          >
                            {reminder.status}
                          </Badge>
                          {reminder.status === "pending" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => sendReminderMutation.mutate(reminder.id)}
                              disabled={sendReminderMutation.isPending}
                              data-testid={`button-send-reminder-${reminder.id}`}
                            >
                              <Send className="w-3 h-3" />
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteReminderMutation.mutate(reminder.id)}
                            disabled={deleteReminderMutation.isPending}
                            data-testid={`button-delete-reminder-${reminder.id}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {upcomingTrips.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <CalendarClock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No upcoming trips</p>
            <p className="text-sm text-muted-foreground">
              Create a trip to see destination times and schedule reminders
            </p>
          </CardContent>
        </Card>
      )}

      <Dialog open={showCreateReminder} onOpenChange={setShowCreateReminder}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              Schedule Email Reminder
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createReminderMutation.mutate(newReminder);
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="scheduledAt">Send Date & Time</Label>
              <Input
                id="scheduledAt"
                type="datetime-local"
                value={newReminder.scheduledAt}
                onChange={(e) => setNewReminder(prev => ({ ...prev, scheduledAt: e.target.value }))}
                required
                data-testid="input-reminder-scheduled-at"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={newReminder.subject}
                onChange={(e) => setNewReminder(prev => ({ ...prev, subject: e.target.value }))}
                required
                data-testid="input-reminder-subject"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="body">Message</Label>
              <Textarea
                id="body"
                value={newReminder.body}
                onChange={(e) => setNewReminder(prev => ({ ...prev, body: e.target.value }))}
                rows={5}
                data-testid="input-reminder-body"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowCreateReminder(false)} data-testid="button-cancel-reminder">
                Cancel
              </Button>
              <Button type="submit" disabled={createReminderMutation.isPending} data-testid="button-submit-reminder">
                <Bell className="w-4 h-4 mr-2" />
                Schedule Reminder
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
