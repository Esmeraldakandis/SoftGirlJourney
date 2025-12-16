import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, LogOut, Users, DollarSign, MapPin, Calendar, FileText, Plus, Edit, Trash2, Eye, Heart, Plane, Hotel, Utensils, Camera, Car, Clock, Check, X, Link2, ExternalLink, Globe, Zap, Cloud, Thermometer, Droplets, Wind, Star, ChevronDown, ChevronUp, Sparkles, Instagram, Search, Hash, Play, Image } from "lucide-react";
import { Booking, Tour, BlogPost, Client, ClientTrip, TripDay, TripActivity, AffiliateProgram } from "@shared/schema";
import { format } from "date-fns";
import { Link } from "wouter";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type TripWithDetails = ClientTrip & { days?: (TripDay & { activities?: TripActivity[] })[] };

interface WeatherData {
  destination: string;
  current: {
    temperature: number;
    conditions: string;
    humidity: number;
    windSpeed: number;
  };
  forecast?: Array<{ date: string; high: number; low: number; conditions: string }>;
}

interface HotelData {
  name: string;
  price?: string;
  rating?: number;
  reviews?: number;
  amenities?: string[];
  images?: Array<{ thumbnail: string }>;
  link?: string;
}

interface EventData {
  title: string;
  date?: string;
  venue?: string;
  link?: string;
}

const ACTIVITY_CATEGORIES = [
  { value: "flight", label: "Flight", icon: Plane },
  { value: "hotel", label: "Hotel", icon: Hotel },
  { value: "dining", label: "Dining", icon: Utensils },
  { value: "activity", label: "Activity", icon: Camera },
  { value: "transport", label: "Transport", icon: Car },
  { value: "other", label: "Other", icon: Clock },
];

export default function AdminDashboard() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [blogDialogOpen, setBlogDialogOpen] = useState(false);
  const [clientDialogOpen, setClientDialogOpen] = useState(false);
  const [tripDialogOpen, setTripDialogOpen] = useState(false);
  const [dayDialogOpen, setDayDialogOpen] = useState(false);
  const [activityDialogOpen, setActivityDialogOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<TripWithDetails | null>(null);
  const [selectedDay, setSelectedDay] = useState<TripDay | null>(null);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [editingTrip, setEditingTrip] = useState<ClientTrip | null>(null);
  const [showDestinationAssistant, setShowDestinationAssistant] = useState(true);
  
  // Instagram scraper state
  const [instagramForm, setInstagramForm] = useState({
    directUrls: "",
    resultsType: "posts" as "posts" | "comments" | "details" | "mentions" | "reels",
    resultsLimit: 12,
    search: "",
    searchType: "hashtag" as "user" | "hashtag" | "place",
    searchLimit: 10,
  });
  const [instagramResults, setInstagramResults] = useState<any[]>([]);
  const [instagramLoading, setInstagramLoading] = useState(false);
  
  // Dream to Deal state
  const [dreamDestination, setDreamDestination] = useState("");
  const [viatorProducts, setViatorProducts] = useState<any[]>([]);
  const [viatorLoading, setViatorLoading] = useState(false);
  const [selectedInspirationImages, setSelectedInspirationImages] = useState<any[]>([]);
  
  const [blogForm, setBlogForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverImage: "",
    tags: "",
  });

  const [clientForm, setClientForm] = useState({
    name: "",
    email: "",
    phone: "",
    preferredDestination: "",
    travelStyle: "",
    budgetRange: "",
    notes: "",
    status: "lead",
  });

  const [tripForm, setTripForm] = useState({
    clientId: "",
    name: "",
    destination: "",
    startDate: "",
    endDate: "",
    totalBudget: "",
    notes: "",
    status: "planning",
  });

  const [dayForm, setDayForm] = useState({
    dayNumber: 1,
    title: "",
    date: "",
    notes: "",
  });

  const [activityForm, setActivityForm] = useState({
    time: "",
    title: "",
    description: "",
    location: "",
    cost: "",
    category: "activity",
    isBooked: false,
    bookingReference: "",
    notes: "",
  });

  const { data: bookings, isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
  });

  const { data: tours, isLoading: toursLoading } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
  });

  const { data: blogPosts, isLoading: blogLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/admin/blog/posts"],
  });

  const { data: clients, isLoading: clientsLoading } = useQuery<Client[]>({
    queryKey: ["/api/admin/clients"],
  });

  const { data: trips, isLoading: tripsLoading } = useQuery<ClientTrip[]>({
    queryKey: ["/api/admin/trips"],
  });

  const { data: tripDetails } = useQuery<TripWithDetails>({
    queryKey: ["/api/admin/trips", selectedTrip?.id],
    enabled: !!selectedTrip?.id,
  });

  const tripDestination = selectedTrip?.destination || "";
  
  const { data: destinationWeather, isLoading: weatherLoading } = useQuery<WeatherData>({
    queryKey: ['/api/weather', tripDestination],
    enabled: !!tripDestination && showDestinationAssistant,
  });

  const { data: destinationHotels, isLoading: hotelsLoading } = useQuery<{ hotels: HotelData[] }>({
    queryKey: ['/api/search/hotels', tripDestination],
    enabled: !!tripDestination && showDestinationAssistant,
  });

  const { data: destinationEvents, isLoading: eventsLoading } = useQuery<{ events: EventData[] }>({
    queryKey: ['/api/search/events', tripDestination],
    enabled: !!tripDestination && showDestinationAssistant,
  });

  const { data: affiliates, isLoading: affiliatesLoading } = useQuery<AffiliateProgram[]>({
    queryKey: ["/api/admin/affiliates"],
  });

  const seedAffiliatesMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/admin/affiliates/seed", {});
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/affiliates"] });
      toast({ title: `Pipeline loaded! ${data.created?.length || 0} programs imported.` });
    },
    onError: () => {
      toast({ title: "Failed to seed affiliates", variant: "destructive" });
    },
  });

  const updateAffiliateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PATCH", `/api/admin/affiliates/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/affiliates"] });
      toast({ title: "Affiliate program updated!" });
    },
    onError: () => {
      toast({ title: "Failed to update affiliate", variant: "destructive" });
    },
  });

  const createBlogMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/admin/blog/posts", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
      setBlogDialogOpen(false);
      resetBlogForm();
      toast({ title: "Blog post created!" });
    },
    onError: () => {
      toast({ title: "Failed to create blog post", variant: "destructive" });
    },
  });

  const updateBlogMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PATCH", `/api/admin/blog/posts/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
      setBlogDialogOpen(false);
      setEditingPost(null);
      resetBlogForm();
      toast({ title: "Blog post updated!" });
    },
    onError: () => {
      toast({ title: "Failed to update blog post", variant: "destructive" });
    },
  });

  const deleteBlogMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/blog/posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
      toast({ title: "Blog post deleted!" });
    },
    onError: () => {
      toast({ title: "Failed to delete blog post", variant: "destructive" });
    },
  });

  const createClientMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/admin/clients", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/clients"] });
      setClientDialogOpen(false);
      resetClientForm();
      toast({ title: "Client added!" });
    },
    onError: () => {
      toast({ title: "Failed to add client", variant: "destructive" });
    },
  });

  const updateClientMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PATCH", `/api/admin/clients/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/clients"] });
      setClientDialogOpen(false);
      setEditingClient(null);
      resetClientForm();
      toast({ title: "Client updated!" });
    },
    onError: () => {
      toast({ title: "Failed to update client", variant: "destructive" });
    },
  });

  const deleteClientMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/clients/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/clients"] });
      toast({ title: "Client deleted!" });
    },
    onError: () => {
      toast({ title: "Failed to delete client", variant: "destructive" });
    },
  });

  const createTripMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/admin/trips", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trips"] });
      setTripDialogOpen(false);
      resetTripForm();
      toast({ title: "Trip created!" });
    },
    onError: () => {
      toast({ title: "Failed to create trip", variant: "destructive" });
    },
  });

  const updateTripMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PATCH", `/api/admin/trips/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trips"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trips", selectedTrip?.id] });
      setTripDialogOpen(false);
      setEditingTrip(null);
      resetTripForm();
      toast({ title: "Trip updated!" });
    },
    onError: () => {
      toast({ title: "Failed to update trip", variant: "destructive" });
    },
  });

  const deleteTripMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/trips/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trips"] });
      setSelectedTrip(null);
      toast({ title: "Trip deleted!" });
    },
    onError: () => {
      toast({ title: "Failed to delete trip", variant: "destructive" });
    },
  });

  const createDayMutation = useMutation({
    mutationFn: async ({ tripId, data }: { tripId: string; data: any }) => {
      const response = await apiRequest("POST", `/api/admin/trips/${tripId}/days`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trips", selectedTrip?.id] });
      setDayDialogOpen(false);
      resetDayForm();
      toast({ title: "Day added!" });
    },
    onError: () => {
      toast({ title: "Failed to add day", variant: "destructive" });
    },
  });

  const deleteDayMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/days/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trips", selectedTrip?.id] });
      toast({ title: "Day deleted!" });
    },
    onError: () => {
      toast({ title: "Failed to delete day", variant: "destructive" });
    },
  });

  const createActivityMutation = useMutation({
    mutationFn: async ({ dayId, data }: { dayId: string; data: any }) => {
      const response = await apiRequest("POST", `/api/admin/days/${dayId}/activities`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trips", selectedTrip?.id] });
      setActivityDialogOpen(false);
      resetActivityForm();
      toast({ title: "Activity added!" });
    },
    onError: () => {
      toast({ title: "Failed to add activity", variant: "destructive" });
    },
  });

  const deleteActivityMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/activities/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trips", selectedTrip?.id] });
      toast({ title: "Activity deleted!" });
    },
    onError: () => {
      toast({ title: "Failed to delete activity", variant: "destructive" });
    },
  });

  const resetBlogForm = () => {
    setBlogForm({ title: "", slug: "", excerpt: "", content: "", coverImage: "", tags: "" });
  };

  const resetClientForm = () => {
    setClientForm({ name: "", email: "", phone: "", preferredDestination: "", travelStyle: "", budgetRange: "", notes: "", status: "lead" });
  };

  const resetTripForm = () => {
    setTripForm({ clientId: "", name: "", destination: "", startDate: "", endDate: "", totalBudget: "", notes: "", status: "planning" });
  };

  const resetDayForm = () => {
    setDayForm({ dayNumber: 1, title: "", date: "", notes: "" });
  };

  const resetActivityForm = () => {
    setActivityForm({ time: "", title: "", description: "", location: "", cost: "", category: "activity", isBooked: false, bookingReference: "", notes: "" });
  };

  const handleEditPost = (post: BlogPost) => {
    setEditingPost(post);
    setBlogForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: post.coverImage || "",
      tags: post.tags?.join(", ") || "",
    });
    setBlogDialogOpen(true);
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setClientForm({
      name: client.name,
      email: client.email,
      phone: client.phone || "",
      preferredDestination: client.preferredDestination || "",
      travelStyle: client.travelStyle || "",
      budgetRange: client.budgetRange || "",
      notes: client.notes || "",
      status: client.status,
    });
    setClientDialogOpen(true);
  };

  const handleSavePost = (publish: boolean = false) => {
    const postData = {
      ...blogForm,
      tags: blogForm.tags.split(",").map(t => t.trim()).filter(Boolean),
      status: publish ? "published" : "draft",
    };

    if (editingPost) {
      updateBlogMutation.mutate({ id: editingPost.id, data: postData });
    } else {
      createBlogMutation.mutate(postData);
    }
  };

  const handleSaveClient = () => {
    if (editingClient) {
      updateClientMutation.mutate({ id: editingClient.id, data: clientForm });
    } else {
      createClientMutation.mutate(clientForm);
    }
  };

  const handleSaveTrip = () => {
    const tripData = {
      ...tripForm,
      totalBudget: tripForm.totalBudget ? parseInt(tripForm.totalBudget) : null,
    };
    if (editingTrip) {
      updateTripMutation.mutate({ id: editingTrip.id, data: tripData });
    } else {
      createTripMutation.mutate(tripData);
    }
  };

  const handleSaveDay = () => {
    if (!selectedTrip) return;
    createDayMutation.mutate({ tripId: selectedTrip.id, data: dayForm });
  };

  const handleSaveActivity = () => {
    if (!selectedDay) return;
    const activityData = {
      ...activityForm,
      cost: activityForm.cost ? parseInt(activityForm.cost) : null,
    };
    createActivityMutation.mutate({ dayId: selectedDay.id, data: activityData });
  };

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-500 text-white">Paid</Badge>;
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      case "awaiting_payment":
        return <Badge className="bg-yellow-500 text-white">Awaiting Payment</Badge>;
      case "failed":
        return <Badge variant="destructive">Failed</Badge>;
      case "expired":
        return <Badge variant="outline">Expired</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getClientStatusBadge = (status: string) => {
    switch (status) {
      case "lead":
        return <Badge variant="secondary">Lead</Badge>;
      case "qualified":
        return <Badge className="bg-blue-500 text-white">Qualified</Badge>;
      case "booked":
        return <Badge className="bg-green-500 text-white">Booked</Badge>;
      case "vip":
        return <Badge className="bg-primary text-primary-foreground">VIP</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTripStatusBadge = (status: string) => {
    switch (status) {
      case "planning":
        return <Badge variant="secondary">Planning</Badge>;
      case "confirmed":
        return <Badge className="bg-green-500 text-white">Confirmed</Badge>;
      case "completed":
        return <Badge className="bg-blue-500 text-white">Completed</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getActivityIcon = (category: string) => {
    const cat = ACTIVITY_CATEGORIES.find(c => c.value === category);
    return cat ? cat.icon : Clock;
  };

  const totalRevenue = bookings
    ?.filter((b) => b.paymentStatus === "paid")
    .reduce((sum, b) => sum + b.totalPrice, 0) || 0;

  const totalBookings = bookings?.length || 0;
  const paidBookings = bookings?.filter((b) => b.paymentStatus === "paid").length || 0;

  if (bookingsLoading || toursLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">Soft Girl Travels</p>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm text-muted-foreground">
              Welcome, {user?.username}
            </span>
            <Link href="/">
              <Button variant="outline" size="sm" data-testid="button-view-site">
                View Site
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-revenue">
                ${totalRevenue.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">From {paidBookings} paid bookings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-bookings">
                {totalBookings}
              </div>
              <p className="text-xs text-muted-foreground">{paidBookings} confirmed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-clients">
                {clients?.length || 0}
              </div>
              <p className="text-xs text-muted-foreground">Managing relationships</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <CardTitle className="text-sm font-medium">Active Trips</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-trips">
                {trips?.filter(t => t.status === "planning" || t.status === "confirmed").length || 0}
              </div>
              <p className="text-xs text-muted-foreground">In planning or confirmed</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="trips" className="space-y-4">
          <TabsList className="flex-wrap">
            <TabsTrigger value="trips" data-testid="tab-trips">
              <Plane className="w-4 h-4 mr-2" />
              Trip Planner
            </TabsTrigger>
            <TabsTrigger value="clients" data-testid="tab-clients">
              <Users className="w-4 h-4 mr-2" />
              Clients
            </TabsTrigger>
            <TabsTrigger value="bookings" data-testid="tab-bookings">
              <Calendar className="w-4 h-4 mr-2" />
              Bookings
            </TabsTrigger>
            <TabsTrigger value="tours" data-testid="tab-tours">
              <MapPin className="w-4 h-4 mr-2" />
              Tours
            </TabsTrigger>
            <TabsTrigger value="blog" data-testid="tab-blog">
              <FileText className="w-4 h-4 mr-2" />
              Blog
            </TabsTrigger>
            <TabsTrigger value="affiliates" data-testid="tab-affiliates">
              <Link2 className="w-4 h-4 mr-2" />
              API Pipeline
            </TabsTrigger>
            <TabsTrigger value="instagram" data-testid="tab-instagram">
              <Instagram className="w-4 h-4 mr-2" />
              Instagram
            </TabsTrigger>
            <TabsTrigger value="dream-to-deal" data-testid="tab-dream-to-deal">
              <Sparkles className="w-4 h-4 mr-2" />
              Dream to Deal
            </TabsTrigger>
          </TabsList>

          <TabsContent value="trips">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-1">
                <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
                  <div>
                    <CardTitle>Trip Plans</CardTitle>
                    <CardDescription>Funliday-style itinerary planning</CardDescription>
                  </div>
                  <Dialog open={tripDialogOpen} onOpenChange={(open) => {
                    setTripDialogOpen(open);
                    if (!open) {
                      setEditingTrip(null);
                      resetTripForm();
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button size="sm" data-testid="button-new-trip">
                        <Plus className="w-4 h-4 mr-2" />
                        New Trip
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Heart className="h-5 w-5 text-primary" />
                          {editingTrip ? "Edit Trip" : "Create New Trip"}
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Client</Label>
                          <Select value={tripForm.clientId} onValueChange={(v) => setTripForm({ ...tripForm, clientId: v })}>
                            <SelectTrigger data-testid="select-trip-client">
                              <SelectValue placeholder="Select a client" />
                            </SelectTrigger>
                            <SelectContent>
                              {clients?.map((client) => (
                                <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Trip Name</Label>
                          <Input value={tripForm.name} onChange={(e) => setTripForm({ ...tripForm, name: e.target.value })} placeholder="e.g., Ibiza Summer Getaway" data-testid="input-trip-name" />
                        </div>
                        <div className="space-y-2">
                          <Label>Destination</Label>
                          <Input value={tripForm.destination} onChange={(e) => setTripForm({ ...tripForm, destination: e.target.value })} placeholder="e.g., Ibiza, Spain" data-testid="input-trip-destination" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Start Date</Label>
                            <Input type="date" value={tripForm.startDate} onChange={(e) => setTripForm({ ...tripForm, startDate: e.target.value })} data-testid="input-trip-start" />
                          </div>
                          <div className="space-y-2">
                            <Label>End Date</Label>
                            <Input type="date" value={tripForm.endDate} onChange={(e) => setTripForm({ ...tripForm, endDate: e.target.value })} data-testid="input-trip-end" />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Budget ($)</Label>
                            <Input type="number" value={tripForm.totalBudget} onChange={(e) => setTripForm({ ...tripForm, totalBudget: e.target.value })} placeholder="5000" data-testid="input-trip-budget" />
                          </div>
                          <div className="space-y-2">
                            <Label>Status</Label>
                            <Select value={tripForm.status} onValueChange={(v) => setTripForm({ ...tripForm, status: v })}>
                              <SelectTrigger data-testid="select-trip-status">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="planning">Planning</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Notes</Label>
                          <Textarea value={tripForm.notes} onChange={(e) => setTripForm({ ...tripForm, notes: e.target.value })} placeholder="Special requests, preferences..." className="resize-none" rows={3} data-testid="input-trip-notes" />
                        </div>
                        <Button onClick={handleSaveTrip} disabled={createTripMutation.isPending || updateTripMutation.isPending || !tripForm.clientId || !tripForm.name || !tripForm.destination} className="w-full" data-testid="button-save-trip">
                          {(createTripMutation.isPending || updateTripMutation.isPending) && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                          Save Trip
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    {tripsLoading ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      </div>
                    ) : trips && trips.length > 0 ? (
                      <div className="space-y-2">
                        {trips.map((trip) => (
                          <div
                            key={trip.id}
                            onClick={() => setSelectedTrip(trip)}
                            className={`p-3 rounded-md cursor-pointer border transition-colors ${selectedTrip?.id === trip.id ? "bg-primary/10 border-primary" : "hover:bg-muted"}`}
                            data-testid={`trip-item-${trip.id}`}
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <h4 className="font-medium">{trip.name}</h4>
                              {getTripStatusBadge(trip.status)}
                            </div>
                            <p className="text-sm text-muted-foreground">{trip.destination}</p>
                            {trip.startDate && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {format(new Date(trip.startDate), "MMM d")}
                                {trip.endDate && ` - ${format(new Date(trip.endDate), "MMM d, yyyy")}`}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Plane className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No trips yet</p>
                        <p className="text-sm">Create a trip to start planning!</p>
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
                  <div>
                    <CardTitle>{selectedTrip ? tripDetails?.name || selectedTrip.name : "Select a Trip"}</CardTitle>
                    <CardDescription>
                      {selectedTrip ? `${tripDetails?.destination || selectedTrip.destination} - Day-by-day itinerary` : "Choose a trip from the list to view and edit the itinerary"}
                    </CardDescription>
                  </div>
                  {selectedTrip && (
                    <div className="flex gap-2 flex-wrap">
                      <Dialog open={dayDialogOpen} onOpenChange={setDayDialogOpen}>
                        <DialogTrigger asChild>
                          <Button size="sm" data-testid="button-add-day">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Day
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add Day to Itinerary</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Day Number</Label>
                                <Input type="number" min="1" value={dayForm.dayNumber} onChange={(e) => setDayForm({ ...dayForm, dayNumber: parseInt(e.target.value) || 1 })} data-testid="input-day-number" />
                              </div>
                              <div className="space-y-2">
                                <Label>Date (optional)</Label>
                                <Input type="date" value={dayForm.date} onChange={(e) => setDayForm({ ...dayForm, date: e.target.value })} data-testid="input-day-date" />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label>Day Title</Label>
                              <Input value={dayForm.title} onChange={(e) => setDayForm({ ...dayForm, title: e.target.value })} placeholder="e.g., Arrival & Beach Day" data-testid="input-day-title" />
                            </div>
                            <div className="space-y-2">
                              <Label>Notes</Label>
                              <Textarea value={dayForm.notes} onChange={(e) => setDayForm({ ...dayForm, notes: e.target.value })} placeholder="Day overview, tips..." className="resize-none" rows={2} data-testid="input-day-notes" />
                            </div>
                            <Button onClick={handleSaveDay} disabled={createDayMutation.isPending || !dayForm.title} className="w-full" data-testid="button-save-day">
                              {createDayMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                              Add Day
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button size="sm" variant="destructive" onClick={() => deleteTripMutation.mutate(selectedTrip.id)} disabled={deleteTripMutation.isPending} data-testid="button-delete-trip">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  {selectedTrip && (
                    <div className="mb-4 border rounded-md overflow-hidden">
                      <button
                        onClick={() => setShowDestinationAssistant(!showDestinationAssistant)}
                        className="w-full flex items-center justify-between gap-2 p-3 bg-primary/5 hover-elevate"
                        data-testid="button-toggle-assistant"
                      >
                        <span className="flex items-center gap-2 font-medium text-sm">
                          <Sparkles className="w-4 h-4 text-primary" />
                          Trip Planning Assistant - {tripDestination}
                        </span>
                        {showDestinationAssistant ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                      
                      {showDestinationAssistant && (
                        <div className="p-3 space-y-3 bg-muted/30">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="p-3 bg-background rounded-md border">
                              <div className="flex items-center gap-2 text-sm font-medium mb-2">
                                <Cloud className="w-4 h-4 text-primary" />
                                Current Weather
                              </div>
                              {weatherLoading ? (
                                <div className="text-xs text-muted-foreground">Loading...</div>
                              ) : destinationWeather?.current ? (
                                <div>
                                  <div className="text-2xl font-bold text-primary">
                                    {destinationWeather.current.temperature}°F
                                  </div>
                                  <p className="text-xs text-muted-foreground">{destinationWeather.current.conditions}</p>
                                  <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <Droplets className="w-3 h-3" />
                                      {destinationWeather.current.humidity}%
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Wind className="w-3 h-3" />
                                      {destinationWeather.current.windSpeed} mph
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-xs text-muted-foreground">No weather data</div>
                              )}
                            </div>
                            
                            <div className="p-3 bg-background rounded-md border md:col-span-2">
                              <div className="flex items-center gap-2 text-sm font-medium mb-2">
                                <Hotel className="w-4 h-4 text-primary" />
                                Suggested Hotels
                              </div>
                              {hotelsLoading ? (
                                <div className="text-xs text-muted-foreground">Loading hotels...</div>
                              ) : destinationHotels?.hotels && destinationHotels.hotels.length > 0 ? (
                                <div className="grid grid-cols-2 gap-2">
                                  {destinationHotels.hotels.slice(0, 4).map((hotel, i) => (
                                    <div key={i} className="text-xs p-2 bg-muted/50 rounded">
                                      <p className="font-medium truncate">{hotel.name}</p>
                                      <div className="flex items-center gap-2 mt-1">
                                        {hotel.rating && (
                                          <span className="flex items-center gap-1">
                                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                                            {hotel.rating}
                                          </span>
                                        )}
                                        {hotel.price && <span className="text-primary font-medium">{hotel.price}</span>}
                                      </div>
                                      {hotel.link && (
                                        <a href={hotel.link} target="_blank" rel="noopener noreferrer" className="text-primary flex items-center gap-1 mt-1">
                                          View <ExternalLink className="w-3 h-3" />
                                        </a>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-xs text-muted-foreground">No hotel suggestions</div>
                              )}
                            </div>
                          </div>
                          
                          {destinationEvents?.events && destinationEvents.events.length > 0 && (
                            <div className="p-3 bg-background rounded-md border">
                              <div className="flex items-center gap-2 text-sm font-medium mb-2">
                                <Calendar className="w-4 h-4 text-primary" />
                                Local Events
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {destinationEvents.events.slice(0, 4).map((event, i) => (
                                  <Badge key={i} variant="secondary" className="text-xs">
                                    {event.title.slice(0, 30)}{event.title.length > 30 ? '...' : ''}
                                    {event.date && <span className="ml-1 opacity-70">({event.date})</span>}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  {selectedTrip ? (
                    <ScrollArea className="h-[350px]">
                      {tripDetails?.days && tripDetails.days.length > 0 ? (
                        <div className="space-y-4">
                          {tripDetails.days.map((day) => (
                            <div key={day.id} className="border rounded-md p-4" data-testid={`day-item-${day.id}`}>
                              <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                                <div>
                                  <h4 className="font-semibold flex items-center gap-2">
                                    <Badge variant="outline">Day {day.dayNumber}</Badge>
                                    {day.title}
                                  </h4>
                                  {day.date && <p className="text-xs text-muted-foreground">{format(new Date(day.date), "EEEE, MMM d, yyyy")}</p>}
                                </div>
                                <div className="flex gap-1">
                                  <Dialog open={activityDialogOpen && selectedDay?.id === day.id} onOpenChange={(open) => {
                                    setActivityDialogOpen(open);
                                    if (open) setSelectedDay(day);
                                    else setSelectedDay(null);
                                  }}>
                                    <DialogTrigger asChild>
                                      <Button size="sm" variant="outline" onClick={() => setSelectedDay(day)} data-testid={`button-add-activity-${day.id}`}>
                                        <Plus className="w-4 h-4" />
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>Add Activity</DialogTitle>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                          <div className="space-y-2">
                                            <Label>Time</Label>
                                            <Input type="time" value={activityForm.time} onChange={(e) => setActivityForm({ ...activityForm, time: e.target.value })} data-testid="input-activity-time" />
                                          </div>
                                          <div className="space-y-2">
                                            <Label>Category</Label>
                                            <Select value={activityForm.category} onValueChange={(v) => setActivityForm({ ...activityForm, category: v })}>
                                              <SelectTrigger data-testid="select-activity-category">
                                                <SelectValue />
                                              </SelectTrigger>
                                              <SelectContent>
                                                {ACTIVITY_CATEGORIES.map((cat) => (
                                                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                                                ))}
                                              </SelectContent>
                                            </Select>
                                          </div>
                                        </div>
                                        <div className="space-y-2">
                                          <Label>Title</Label>
                                          <Input value={activityForm.title} onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })} placeholder="e.g., Check-in at Hotel" data-testid="input-activity-title" />
                                        </div>
                                        <div className="space-y-2">
                                          <Label>Location</Label>
                                          <Input value={activityForm.location} onChange={(e) => setActivityForm({ ...activityForm, location: e.target.value })} placeholder="e.g., Ushuaia Beach Hotel" data-testid="input-activity-location" />
                                        </div>
                                        <div className="space-y-2">
                                          <Label>Description</Label>
                                          <Textarea value={activityForm.description} onChange={(e) => setActivityForm({ ...activityForm, description: e.target.value })} placeholder="Activity details..." className="resize-none" rows={2} data-testid="input-activity-description" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div className="space-y-2">
                                            <Label>Cost ($)</Label>
                                            <Input type="number" value={activityForm.cost} onChange={(e) => setActivityForm({ ...activityForm, cost: e.target.value })} placeholder="0" data-testid="input-activity-cost" />
                                          </div>
                                          <div className="space-y-2">
                                            <Label>Booking Reference</Label>
                                            <Input value={activityForm.bookingReference} onChange={(e) => setActivityForm({ ...activityForm, bookingReference: e.target.value })} placeholder="ABC123" data-testid="input-activity-ref" />
                                          </div>
                                        </div>
                                        <Button onClick={handleSaveActivity} disabled={createActivityMutation.isPending || !activityForm.title} className="w-full" data-testid="button-save-activity">
                                          {createActivityMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                                          Add Activity
                                        </Button>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                  <Button size="sm" variant="ghost" onClick={() => deleteDayMutation.mutate(day.id)} disabled={deleteDayMutation.isPending} data-testid={`button-delete-day-${day.id}`}>
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                              {day.notes && <p className="text-sm text-muted-foreground mb-3">{day.notes}</p>}
                              {day.activities && day.activities.length > 0 ? (
                                <div className="space-y-2">
                                  {day.activities.map((activity) => {
                                    const ActivityIcon = getActivityIcon(activity.category || "other");
                                    return (
                                      <div key={activity.id} className="flex items-start gap-3 p-2 rounded bg-muted/50" data-testid={`activity-item-${activity.id}`}>
                                        <div className="p-2 rounded bg-primary/10">
                                          <ActivityIcon className="w-4 h-4 text-primary" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-center gap-2 flex-wrap">
                                            {activity.time && <span className="text-xs text-muted-foreground">{activity.time}</span>}
                                            <span className="font-medium">{activity.title}</span>
                                            {activity.isBooked && <Check className="w-4 h-4 text-green-500" />}
                                          </div>
                                          {activity.location && <p className="text-sm text-muted-foreground">{activity.location}</p>}
                                          {activity.cost && <p className="text-sm text-primary">${activity.cost}</p>}
                                        </div>
                                        <Button size="sm" variant="ghost" onClick={() => deleteActivityMutation.mutate(activity.id)} data-testid={`button-delete-activity-${activity.id}`}>
                                          <X className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <p className="text-sm text-muted-foreground italic">No activities yet. Click + to add.</p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12 text-muted-foreground">
                          <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>No days in this itinerary yet</p>
                          <p className="text-sm">Click "Add Day" to start building the trip!</p>
                        </div>
                      )}
                    </ScrollArea>
                  ) : (
                    <div className="flex items-center justify-center h-[400px] text-muted-foreground">
                      <div className="text-center">
                        <Plane className="h-16 w-16 mx-auto mb-4 opacity-30" />
                        <p>Select a trip from the list</p>
                        <p className="text-sm">or create a new one to start planning</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="clients">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle>Client Management</CardTitle>
                  <CardDescription>Manage your travel clients and their preferences</CardDescription>
                </div>
                <Dialog open={clientDialogOpen} onOpenChange={(open) => {
                  setClientDialogOpen(open);
                  if (!open) {
                    setEditingClient(null);
                    resetClientForm();
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-new-client">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Client
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Heart className="h-5 w-5 text-primary" />
                        {editingClient ? "Edit Client" : "Add New Client"}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input value={clientForm.name} onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })} placeholder="Full name" data-testid="input-client-name" />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input type="email" value={clientForm.email} onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })} placeholder="email@example.com" data-testid="input-client-email" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Phone</Label>
                          <Input value={clientForm.phone} onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })} placeholder="(555) 555-5555" data-testid="input-client-phone" />
                        </div>
                        <div className="space-y-2">
                          <Label>Status</Label>
                          <Select value={clientForm.status} onValueChange={(v) => setClientForm({ ...clientForm, status: v })}>
                            <SelectTrigger data-testid="select-client-status">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="lead">Lead</SelectItem>
                              <SelectItem value="qualified">Qualified</SelectItem>
                              <SelectItem value="booked">Booked</SelectItem>
                              <SelectItem value="vip">VIP</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Preferred Destination</Label>
                          <Input value={clientForm.preferredDestination} onChange={(e) => setClientForm({ ...clientForm, preferredDestination: e.target.value })} placeholder="e.g., Ibiza" data-testid="input-client-destination" />
                        </div>
                        <div className="space-y-2">
                          <Label>Travel Style</Label>
                          <Input value={clientForm.travelStyle} onChange={(e) => setClientForm({ ...clientForm, travelStyle: e.target.value })} placeholder="e.g., Luxury, Adventure" data-testid="input-client-style" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Budget Range</Label>
                        <Input value={clientForm.budgetRange} onChange={(e) => setClientForm({ ...clientForm, budgetRange: e.target.value })} placeholder="e.g., $5,000 - $10,000" data-testid="input-client-budget" />
                      </div>
                      <div className="space-y-2">
                        <Label>Notes</Label>
                        <Textarea value={clientForm.notes} onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })} placeholder="Special requirements, preferences..." className="resize-none" rows={3} data-testid="input-client-notes" />
                      </div>
                      <Button onClick={handleSaveClient} disabled={createClientMutation.isPending || updateClientMutation.isPending || !clientForm.name || !clientForm.email} className="w-full" data-testid="button-save-client">
                        {(createClientMutation.isPending || updateClientMutation.isPending) && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                        {editingClient ? "Update Client" : "Add Client"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {clientsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : clients && clients.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Client</TableHead>
                        <TableHead>Preferred Destination</TableHead>
                        <TableHead>Travel Style</TableHead>
                        <TableHead>Budget</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {clients.map((client) => (
                        <TableRow key={client.id} data-testid={`row-client-${client.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{client.name}</div>
                              <div className="text-sm text-muted-foreground">{client.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>{client.preferredDestination || "-"}</TableCell>
                          <TableCell>{client.travelStyle || "-"}</TableCell>
                          <TableCell>{client.budgetRange || "-"}</TableCell>
                          <TableCell>{getClientStatusBadge(client.status)}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button size="icon" variant="ghost" onClick={() => handleEditClient(client)} data-testid={`button-edit-client-${client.id}`}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button size="icon" variant="ghost" onClick={() => deleteClientMutation.mutate(client.id)} disabled={deleteClientMutation.isPending} data-testid={`button-delete-client-${client.id}`}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No clients yet</p>
                    <p className="text-sm">Click "Add Client" to get started!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>View and manage all tour bookings</CardDescription>
              </CardHeader>
              <CardContent>
                {bookings && bookings.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Tour</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Travelers</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.map((booking) => (
                        <TableRow key={booking.id} data-testid={`row-booking-${booking.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{booking.firstName} {booking.lastName}</div>
                              <div className="text-sm text-muted-foreground">{booking.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>{booking.tourName}</TableCell>
                          <TableCell>{format(new Date(booking.startDate), "MMM d, yyyy")}</TableCell>
                          <TableCell>{booking.travelers}</TableCell>
                          <TableCell>${booking.totalPrice.toLocaleString()}</TableCell>
                          <TableCell>{getStatusBadge(booking.paymentStatus)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No bookings yet</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tours">
            <Card>
              <CardHeader>
                <CardTitle>Tour Packages</CardTitle>
                <CardDescription>View all available tour packages</CardDescription>
              </CardHeader>
              <CardContent>
                {tours && tours.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Max People</TableHead>
                        <TableHead>Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tours.map((tour) => (
                        <TableRow key={tour.id} data-testid={`row-tour-${tour.id}`}>
                          <TableCell className="font-medium">{tour.name}</TableCell>
                          <TableCell>{tour.location}</TableCell>
                          <TableCell>{tour.duration}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">{tour.category}</Badge>
                          </TableCell>
                          <TableCell>{tour.maxPeople}</TableCell>
                          <TableCell>${tour.price.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No tours available</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="blog">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle>Blog Posts</CardTitle>
                  <CardDescription>Create and manage blog content</CardDescription>
                </div>
                <Dialog open={blogDialogOpen} onOpenChange={(open) => {
                  setBlogDialogOpen(open);
                  if (!open) {
                    setEditingPost(null);
                    resetBlogForm();
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-new-post">
                      <Plus className="w-4 h-4 mr-2" />
                      New Post
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Heart className="h-5 w-5 text-primary" />
                        {editingPost ? "Edit Blog Post" : "Create New Post"}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={blogForm.title}
                          onChange={(e) => {
                            setBlogForm({ 
                              ...blogForm, 
                              title: e.target.value,
                              slug: editingPost ? blogForm.slug : generateSlug(e.target.value)
                            });
                          }}
                          placeholder="Enter post title..."
                          data-testid="input-blog-title"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="slug">Slug</Label>
                        <Input
                          id="slug"
                          value={blogForm.slug}
                          onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                          placeholder="url-friendly-slug"
                          data-testid="input-blog-slug"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="excerpt">Excerpt</Label>
                        <Textarea
                          id="excerpt"
                          value={blogForm.excerpt}
                          onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                          placeholder="Brief summary of the post..."
                          className="resize-none"
                          rows={2}
                          data-testid="input-blog-excerpt"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="content">Content</Label>
                        <Textarea
                          id="content"
                          value={blogForm.content}
                          onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                          placeholder="Write your blog post content..."
                          className="resize-none"
                          rows={10}
                          data-testid="input-blog-content"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="coverImage">Cover Image URL</Label>
                        <Input
                          id="coverImage"
                          value={blogForm.coverImage}
                          onChange={(e) => setBlogForm({ ...blogForm, coverImage: e.target.value })}
                          placeholder="https://example.com/image.jpg"
                          data-testid="input-blog-cover"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                        <Input
                          id="tags"
                          value={blogForm.tags}
                          onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })}
                          placeholder="travel, tips, destinations"
                          data-testid="input-blog-tags"
                        />
                      </div>
                      <div className="flex gap-2 justify-end flex-wrap pt-4">
                        <Button
                          variant="outline"
                          onClick={() => handleSavePost(false)}
                          disabled={createBlogMutation.isPending || updateBlogMutation.isPending || !blogForm.title || !blogForm.slug || !blogForm.excerpt || !blogForm.content}
                          data-testid="button-save-draft"
                        >
                          Save as Draft
                        </Button>
                        <Button
                          onClick={() => handleSavePost(true)}
                          disabled={createBlogMutation.isPending || updateBlogMutation.isPending || !blogForm.title || !blogForm.slug || !blogForm.excerpt || !blogForm.content}
                          data-testid="button-publish"
                        >
                          {createBlogMutation.isPending || updateBlogMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          ) : null}
                          Publish
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {blogLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : blogPosts && blogPosts.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {blogPosts.map((post) => (
                        <TableRow key={post.id} data-testid={`row-blog-${post.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{post.title}</div>
                              <div className="text-sm text-muted-foreground">/{post.slug}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={post.status === "published" ? "default" : "secondary"}>
                              {post.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {post.createdAt ? format(new Date(post.createdAt), "MMM d, yyyy") : "-"}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {post.status === "published" && (
                                <Link href={`/blog/${post.slug}`} target="_blank">
                                  <Button size="icon" variant="ghost" data-testid={`button-view-${post.id}`}>
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </Link>
                              )}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleEditPost(post)}
                                data-testid={`button-edit-${post.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => deleteBlogMutation.mutate(post.id)}
                                disabled={deleteBlogMutation.isPending}
                                data-testid={`button-delete-${post.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No blog posts yet</p>
                    <p className="text-sm">Click "New Post" to create your first post!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="affiliates">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Link2 className="h-5 w-5 text-primary" />
                    API & Affiliate Pipeline
                  </CardTitle>
                  <CardDescription>Manage your travel API integrations and affiliate partnerships</CardDescription>
                </div>
                <Button 
                  onClick={() => seedAffiliatesMutation.mutate()}
                  disabled={seedAffiliatesMutation.isPending}
                  data-testid="button-seed-affiliates"
                >
                  {seedAffiliatesMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Zap className="w-4 h-4 mr-2" />
                  )}
                  Load Pipeline Data
                </Button>
              </CardHeader>
              <CardContent>
                {affiliatesLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : affiliates && affiliates.length > 0 ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                      <Card className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                            {affiliates.filter(a => a.status === "approved").length}
                          </div>
                          <p className="text-sm text-green-600 dark:text-green-400">Approved</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800">
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                            {affiliates.filter(a => a.status === "not_applied").length}
                          </div>
                          <p className="text-sm text-yellow-600 dark:text-yellow-400">Not Applied</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800">
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                            {affiliates.filter(a => a.status === "declined").length}
                          </div>
                          <p className="text-sm text-red-600 dark:text-red-400">Declined</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
                        <CardContent className="p-4">
                          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                            {affiliates.filter(a => a.hasApiIntegration).length}
                          </div>
                          <p className="text-sm text-blue-600 dark:text-blue-400">With API</p>
                        </CardContent>
                      </Card>
                    </div>
                    
                    <ScrollArea className="h-[500px]">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Program</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>API</TableHead>
                            <TableHead>Notes</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {affiliates.map((program) => (
                            <TableRow key={program.id} data-testid={`row-affiliate-${program.id}`}>
                              <TableCell>
                                <div className="flex flex-col gap-1">
                                  <span className="font-medium">{program.programName}</span>
                                  <a 
                                    href={program.website} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                                  >
                                    <Globe className="w-3 h-3" />
                                    Visit Site
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge 
                                  variant={
                                    program.status === "approved" ? "default" :
                                    program.status === "declined" ? "destructive" :
                                    "secondary"
                                  }
                                  className={program.status === "approved" ? "bg-green-500" : ""}
                                >
                                  {program.status === "not_applied" ? "Not Applied" : program.status}
                                </Badge>
                                {program.declineReason && (
                                  <p className="text-xs text-muted-foreground mt-1">{program.declineReason}</p>
                                )}
                              </TableCell>
                              <TableCell>
                                {program.hasApiIntegration ? (
                                  <div className="flex flex-col gap-1">
                                    <Badge variant="outline" className="text-green-600 border-green-300 w-fit">
                                      <Check className="w-3 h-3 mr-1" /> API Ready
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">{program.apiAuthType}</span>
                                    {program.apiKeyName && (
                                      <code className="text-xs bg-muted px-1 rounded">{program.apiKeyName}</code>
                                    )}
                                  </div>
                                ) : (
                                  <Badge variant="outline" className="text-muted-foreground">
                                    <X className="w-3 h-3 mr-1" /> No API
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                <p className="text-sm max-w-[200px] truncate">{program.notes}</p>
                                {program.apiNotes && (
                                  <p className="text-xs text-muted-foreground max-w-[200px] truncate mt-1">{program.apiNotes}</p>
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  {program.hasApiIntegration && (
                                    <Button
                                      size="sm"
                                      variant={program.isActive ? "default" : "outline"}
                                      onClick={() => updateAffiliateMutation.mutate({ 
                                        id: program.id, 
                                        data: { isActive: !program.isActive } 
                                      })}
                                      disabled={updateAffiliateMutation.isPending}
                                      data-testid={`button-toggle-${program.id}`}
                                    >
                                      {program.isActive ? "Active" : "Activate"}
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Link2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No affiliate programs loaded</p>
                    <p className="text-sm">Click "Load Pipeline Data" to import your CSV data!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="instagram">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Instagram className="h-5 w-5 text-primary" />
                    Instagram Scraper
                  </CardTitle>
                  <CardDescription>
                    Scrape travel content for inspiration and social proof
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Link2 className="w-4 h-4" />
                      Instagram URLs (one per line)
                    </Label>
                    <Textarea
                      placeholder="https://www.instagram.com/natgeotravel/&#10;https://www.instagram.com/beautifuldestinations/"
                      value={instagramForm.directUrls}
                      onChange={(e) => setInstagramForm({ ...instagramForm, directUrls: e.target.value })}
                      className="min-h-[80px]"
                      data-testid="input-instagram-urls"
                    />
                    <p className="text-xs text-muted-foreground">Enter profile, post, or hashtag URLs</p>
                  </div>

                  <div className="border-t pt-4">
                    <Label className="flex items-center gap-2 mb-2">
                      <Search className="w-4 h-4" />
                      Or Search Instagram
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        placeholder="Search query..."
                        value={instagramForm.search}
                        onChange={(e) => setInstagramForm({ ...instagramForm, search: e.target.value })}
                        data-testid="input-instagram-search"
                      />
                      <Select
                        value={instagramForm.searchType}
                        onValueChange={(v: "user" | "hashtag" | "place") => setInstagramForm({ ...instagramForm, searchType: v })}
                      >
                        <SelectTrigger data-testid="select-search-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hashtag">
                            <span className="flex items-center gap-2"><Hash className="w-3 h-3" /> Hashtag</span>
                          </SelectItem>
                          <SelectItem value="user">
                            <span className="flex items-center gap-2"><Users className="w-3 h-3" /> User</span>
                          </SelectItem>
                          <SelectItem value="place">
                            <span className="flex items-center gap-2"><MapPin className="w-3 h-3" /> Place</span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="mt-2">
                      <Label className="text-xs text-muted-foreground">Search results limit</Label>
                      <Input
                        type="number"
                        min={1}
                        max={250}
                        value={instagramForm.searchLimit}
                        onChange={(e) => setInstagramForm({ ...instagramForm, searchLimit: parseInt(e.target.value) || 10 })}
                        className="mt-1"
                        data-testid="input-search-limit"
                      />
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-3">
                    <div>
                      <Label>What to scrape</Label>
                      <Select
                        value={instagramForm.resultsType}
                        onValueChange={(v: "posts" | "comments" | "details" | "mentions" | "reels") => setInstagramForm({ ...instagramForm, resultsType: v })}
                      >
                        <SelectTrigger className="mt-1" data-testid="select-results-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="posts">
                            <span className="flex items-center gap-2"><Image className="w-3 h-3" /> Posts</span>
                          </SelectItem>
                          <SelectItem value="reels">
                            <span className="flex items-center gap-2"><Play className="w-3 h-3" /> Reels</span>
                          </SelectItem>
                          <SelectItem value="comments">
                            <span className="flex items-center gap-2"><FileText className="w-3 h-3" /> Comments</span>
                          </SelectItem>
                          <SelectItem value="details">
                            <span className="flex items-center gap-2"><Eye className="w-3 h-3" /> Profile Details</span>
                          </SelectItem>
                          <SelectItem value="mentions">
                            <span className="flex items-center gap-2"><Users className="w-3 h-3" /> Mentions</span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Results per URL (max)</Label>
                      <Input
                        type="number"
                        min={1}
                        max={100}
                        value={instagramForm.resultsLimit}
                        onChange={(e) => setInstagramForm({ ...instagramForm, resultsLimit: parseInt(e.target.value) || 12 })}
                        className="mt-1"
                        data-testid="input-results-limit"
                      />
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    onClick={async () => {
                      setInstagramLoading(true);
                      try {
                        const body: any = {
                          resultsType: instagramForm.resultsType,
                          resultsLimit: instagramForm.resultsLimit,
                        };
                        
                        if (instagramForm.directUrls.trim()) {
                          body.directUrls = instagramForm.directUrls.split("\n").map(u => u.trim()).filter(Boolean);
                        }
                        
                        if (instagramForm.search.trim()) {
                          body.search = instagramForm.search.trim();
                          body.searchType = instagramForm.searchType;
                          body.searchLimit = instagramForm.searchLimit;
                        }

                        const response = await apiRequest("POST", "/api/admin/instagram/scrape", body);
                        const data = await response.json();
                        
                        if (data.posts) {
                          setInstagramResults(data.posts);
                          toast({ title: "Success!", description: `Scraped ${data.posts.length} items from Instagram` });
                        } else if (data.error) {
                          toast({ title: "Error", description: data.error, variant: "destructive" });
                        }
                      } catch (error: any) {
                        toast({ title: "Error", description: error.message || "Failed to scrape Instagram", variant: "destructive" });
                      } finally {
                        setInstagramLoading(false);
                      }
                    }}
                    disabled={instagramLoading || (!instagramForm.directUrls.trim() && !instagramForm.search.trim())}
                    data-testid="button-scrape-instagram"
                  >
                    {instagramLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Scraping...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Start Scraping
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Image className="h-5 w-5 text-primary" />
                    Scraped Content
                    {instagramResults.length > 0 && (
                      <Badge variant="secondary">{instagramResults.length} items</Badge>
                    )}
                  </CardTitle>
                  <CardDescription>
                    Preview scraped content for your website or inspiration
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {instagramResults.length > 0 ? (
                    <ScrollArea className="h-[600px]">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {instagramResults.map((item: any, index: number) => (
                          <div key={index} className="group relative rounded-md overflow-hidden border bg-card">
                            {item.displayUrl || item.thumbnailUrl || item.previewUrl ? (
                              <div className="aspect-square relative">
                                <img
                                  src={item.displayUrl || item.thumbnailUrl || item.previewUrl}
                                  alt={item.caption?.slice(0, 50) || "Instagram post"}
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end">
                                  <p className="text-white text-xs line-clamp-4">
                                    {item.caption || "No caption"}
                                  </p>
                                  <div className="flex items-center gap-3 mt-2 text-white/80 text-xs">
                                    {item.likesCount !== undefined && (
                                      <span className="flex items-center gap-1">
                                        <Heart className="w-3 h-3" /> {item.likesCount?.toLocaleString()}
                                      </span>
                                    )}
                                    {item.commentsCount !== undefined && (
                                      <span className="flex items-center gap-1">
                                        <FileText className="w-3 h-3" /> {item.commentsCount?.toLocaleString()}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="aspect-square bg-muted flex items-center justify-center">
                                <Instagram className="w-8 h-8 text-muted-foreground" />
                              </div>
                            )}
                            <div className="p-2 space-y-1">
                              {item.ownerUsername && (
                                <p className="text-xs font-medium truncate">@{item.ownerUsername}</p>
                              )}
                              {item.timestamp && (
                                <p className="text-xs text-muted-foreground">
                                  {new Date(item.timestamp).toLocaleDateString()}
                                </p>
                              )}
                              {item.url && (
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-primary hover:underline flex items-center gap-1"
                                >
                                  View on IG <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  ) : (
                    <div className="text-center py-16 text-muted-foreground">
                      <Instagram className="h-16 w-16 mx-auto mb-4 opacity-30" />
                      <p className="text-lg font-medium">No content scraped yet</p>
                      <p className="text-sm mt-2">Enter Instagram URLs or search to get started</p>
                      <div className="mt-6 text-xs space-y-1">
                        <p>Try scraping travel inspiration accounts like:</p>
                        <p className="font-mono text-primary">@natgeotravel, @beautifuldestinations, @travel</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="dream-to-deal">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Dream to Deal Engine
                  </CardTitle>
                  <CardDescription>
                    Turn inspiration into bookable experiences with Viator
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Destination</Label>
                    <Input
                      placeholder="Enter destination (e.g., Paris, Bali, Hawaii)"
                      value={dreamDestination}
                      onChange={(e) => setDreamDestination(e.target.value)}
                      data-testid="input-dream-destination"
                    />
                    <p className="text-xs text-muted-foreground">
                      Search for tours and activities at this destination
                    </p>
                  </div>

                  <Button
                    className="w-full"
                    onClick={async () => {
                      if (!dreamDestination.trim()) return;
                      setViatorLoading(true);
                      try {
                        const response = await fetch(`/api/viator/products/search?destination=${encodeURIComponent(dreamDestination)}`);
                        const data = await response.json();
                        if (data.products) {
                          setViatorProducts(data.products);
                          toast({ 
                            title: "Found experiences!", 
                            description: `${data.products.length} tours and activities available` 
                          });
                        } else if (data.error) {
                          toast({ title: "Error", description: data.error, variant: "destructive" });
                        }
                      } catch (error: any) {
                        toast({ 
                          title: "API Error", 
                          description: error.message || "Failed to fetch Viator products", 
                          variant: "destructive" 
                        });
                      } finally {
                        setViatorLoading(false);
                      }
                    }}
                    disabled={viatorLoading || !dreamDestination.trim()}
                    data-testid="button-search-viator"
                  >
                    {viatorLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Searching...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 mr-2" />
                        Find Experiences
                      </>
                    )}
                  </Button>

                  {instagramResults.length > 0 && (
                    <div className="border-t pt-4 mt-4">
                      <Label className="flex items-center gap-2 mb-2">
                        <Instagram className="w-4 h-4" />
                        Use Scraped Images ({instagramResults.length})
                      </Label>
                      <p className="text-xs text-muted-foreground mb-2">
                        Select images from your Instagram scrapes to create shoppable galleries
                      </p>
                      <div className="grid grid-cols-3 gap-2 max-h-[200px] overflow-y-auto">
                        {instagramResults.slice(0, 9).map((item, index) => (
                          <button
                            key={index}
                            onClick={() => {
                              if (selectedInspirationImages.includes(item)) {
                                setSelectedInspirationImages(prev => prev.filter(i => i !== item));
                              } else {
                                setSelectedInspirationImages(prev => [...prev, item]);
                              }
                            }}
                            className={`relative aspect-square rounded overflow-hidden border-2 transition-all ${
                              selectedInspirationImages.includes(item) 
                                ? 'border-primary ring-2 ring-primary/30' 
                                : 'border-transparent hover:border-muted-foreground/30'
                            }`}
                          >
                            <img
                              src={item.displayUrl || item.thumbnailUrl}
                              alt="Instagram content"
                              className="w-full h-full object-cover"
                            />
                            {selectedInspirationImages.includes(item) && (
                              <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                                <Check className="w-6 h-6 text-white" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                      {selectedInspirationImages.length > 0 && (
                        <p className="text-xs text-primary mt-2">
                          {selectedInspirationImages.length} image(s) selected
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-primary" />
                    Bookable Experiences
                    {viatorProducts.length > 0 && (
                      <Badge variant="secondary">{viatorProducts.length} products</Badge>
                    )}
                  </CardTitle>
                  <CardDescription>
                    Click any experience to get an affiliate link for invoices
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {viatorProducts.length > 0 ? (
                    <ScrollArea className="h-[600px]">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {viatorProducts.map((product: any, index: number) => (
                          <Card key={index} className="overflow-hidden hover-elevate">
                            {product.images?.[0]?.variants?.[0]?.url && (
                              <div className="aspect-video relative">
                                <img
                                  src={product.images[0].variants[0].url}
                                  alt={product.title}
                                  className="w-full h-full object-cover"
                                />
                                {product.rating && (
                                  <Badge className="absolute top-2 left-2 gap-1">
                                    <Star className="w-3 h-3 fill-current" />
                                    {product.rating.toFixed(1)}
                                  </Badge>
                                )}
                              </div>
                            )}
                            <div className="p-4 space-y-2">
                              <h4 className="font-semibold line-clamp-2 text-sm">
                                {product.title}
                              </h4>
                              {product.duration && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {product.duration.fixedDurationInMinutes 
                                    ? `${Math.round(product.duration.fixedDurationInMinutes / 60)} hours`
                                    : 'Varies'
                                  }
                                </p>
                              )}
                              {product.pricing && (
                                <p className="text-lg font-bold text-primary">
                                  ${product.pricing.summary?.fromPrice?.toFixed(2) || 'Price varies'}
                                </p>
                              )}
                              <div className="flex gap-2 pt-2">
                                <Button 
                                  size="sm" 
                                  className="flex-1"
                                  onClick={() => {
                                    const link = `https://www.viator.com/tours/${product.productCode}`;
                                    navigator.clipboard.writeText(link);
                                    toast({ 
                                      title: "Affiliate link copied!", 
                                      description: "Paste this link in your invoice to earn commission" 
                                    });
                                  }}
                                >
                                  <Link2 className="w-3 h-3 mr-1" />
                                  Copy Link
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => window.open(`https://www.viator.com/tours/${product.productCode}`, '_blank')}
                                >
                                  <ExternalLink className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  ) : (
                    <div className="text-center py-16 text-muted-foreground">
                      <Sparkles className="h-16 w-16 mx-auto mb-4 opacity-30" />
                      <p className="text-lg font-medium">No experiences loaded</p>
                      <p className="text-sm mt-2">
                        Enter a destination and search to find bookable tours
                      </p>
                      <div className="mt-6 p-4 bg-muted/50 rounded-md text-left max-w-md mx-auto">
                        <p className="text-sm font-medium mb-2">How Dream to Deal works:</p>
                        <ol className="text-xs space-y-1 list-decimal list-inside">
                          <li>Scrape travel inspiration from Instagram</li>
                          <li>Search for real tours at that destination</li>
                          <li>Copy affiliate links for your invoices</li>
                          <li>Earn commission when clients book!</li>
                        </ol>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
