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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Loader2, LogOut, Users, DollarSign, MapPin, Calendar, FileText, Plus, Edit, Trash2, Eye, Heart, Plane, Hotel, Utensils, Camera, Car, Clock, Check, X, Link2, ExternalLink, Globe, Zap, Cloud, Thermometer, Droplets, Wind, Star, ChevronDown, ChevronUp, Sparkles, Instagram, Search, Hash, Play, Image, Bell, Target, TrendingUp, RefreshCw, Shield, Building, Building2, Mail, Phone, Filter, AlertCircle, Tag, Handshake, BadgeDollarSign, Megaphone, UserCheck, UserPlus, ArrowUpRight, PercentIcon, Trophy, Award, ShieldAlert, Activity, ListChecks, BarChart3 } from "lucide-react";
import { VirtualClock } from "@/components/VirtualClock";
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
  
  // Yul Admin Assistant state
  const [yulOpen, setYulOpen] = useState(false);
  const [yulMessage, setYulMessage] = useState("");
  const [yulHistory, setYulHistory] = useState<Array<{ role: "user" | "assistant"; content: string; action?: string; data?: any }>>([
    { role: "assistant", content: "Hey Esmeralda! I'm Yul, your admin assistant. I can help you with:\n\n- **Email campaigns** - \"check email status\", \"send campaign\"\n- **Contacts** - \"list contacts\", \"sync leads\"\n- **Marketing** - \"email blast to prospects\"\n\nPowered by Brevo (free tier: 300 emails/day)!" }
  ]);
  const [yulLoading, setYulLoading] = useState(false);
  
  // Yul Discovery state (Endpoint Maximizer)
  const [discoveryStatus, setDiscoveryStatus] = useState<any>(null);
  const [discoveryLoading, setDiscoveryLoading] = useState(false);
  const [flightSearch, setFlightSearch] = useState({ from: "", to: "", outbound: "", return: "" });
  const [flightResults, setFlightResults] = useState<any>(null);
  const [flightLoading, setFlightLoading] = useState(false);
  const [banditResults, setBanditResults] = useState<any[]>([]);
  
  // Zero Dry Weeks state
  const [zdwStatus, setZdwStatus] = useState<any>(null);
  const [zdwLoading, setZdwLoading] = useState(false);
  const [weeklyPlan, setWeeklyPlan] = useState<any>(null);

  // LeadShark B2B state
  const [leadSharkStatus, setLeadSharkStatus] = useState<any>(null);
  const [leadSharkLeads, setLeadSharkLeads] = useState<any[]>([]);
  const [leadSharkStats, setLeadSharkStats] = useState<any>(null);
  const [leadSharkLoading, setLeadSharkLoading] = useState(false);
  const [leadSharkLeadsLoading, setLeadSharkLeadsLoading] = useState(false);
  const [scrapeLoading, setScrapeLoading] = useState<string | null>(null);
  const [leadSharkFilter, setLeadSharkFilter] = useState({ source: "", tier: "" });
  const [leadSharkActiveTab, setLeadSharkActiveTab] = useState("overview");
  const [selectedLead, setSelectedLead] = useState<any>(null);
  // Scrape forms
  const [mapsForm, setMapsForm] = useState({ searchStrings: "travel agency, wedding planner, corporate events", location: "Los Angeles, CA", maxPlaces: 20 });
  const [fbForm, setFbForm] = useState({ urls: "", limit: 50 });
  const [upworkForm, setUpworkForm] = useState({ keywords: "travel planning, corporate travel, event planning", category: "" });
  const [igForm, setIgForm] = useState({ usernames: "natgeotravel,lonelyplanet,condétraveler" });
  const [pipelineForm, setPipelineForm] = useState({ keywords: "travel", jobTitle: "Travel Manager", industry: "Hospitality", location: "United States", limit: 50 });
  // Daily quota tracking (ZDW for LeadShark)
  const [leadSharkQuotas, setLeadSharkQuotas] = useState({
    maps: { used: 0, target: 20 },
    facebook: { used: 0, target: 20 },
    upwork: { used: 0, target: 10 },
    instagram: { used: 0, target: 10 },
  });
  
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

  const [agentForm, setAgentForm] = useState({
    firstName: "",
    lastName: "",
    areaCode: "",
    password: "",
    confirmPassword: "",
  });

  const generatedUsername = agentForm.firstName && agentForm.lastName && agentForm.areaCode
    ? `${agentForm.firstName.charAt(0)}${agentForm.lastName}${agentForm.areaCode}`.toUpperCase()
    : "";

  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [agentDetailTab, setAgentDetailTab] = useState<"missions" | "history" | "logs">("missions");
  const [missionForm, setMissionForm] = useState({ clientName: "", title: "", description: "", complexity: "simple", clientClass: "standard", notes: "" });
  const [missionDialogOpen, setMissionDialogOpen] = useState(false);
  const [completeMissionOpen, setCompleteMissionOpen] = useState(false);
  const [selectedMission, setSelectedMission] = useState<any>(null);
  const [completionForm, setCompletionForm] = useState({ outcome: "success", rating: "5", onTimeDelivery: true, revisionsRequested: "0", isEscalated: false });
  const [tierEvalResult, setTierEvalResult] = useState<any>(null);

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

  const [leadPoolFilter, setLeadPoolFilter] = useState({ status: "", source: "", priority: "" });
  const [leadPoolDialogOpen, setLeadPoolDialogOpen] = useState(false);
  const [selectedPoolLead, setSelectedPoolLead] = useState<any>(null);
  const [leadForm, setLeadForm] = useState({ name: "", email: "", phone: "", destination: "", budget: "", groupSize: "", travelDates: "", message: "", source: "website", sourceTag: "", priority: "normal" });

  const { data: leadPoolData, isLoading: leadPoolLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/lead-pool"],
  });

  const createLeadMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/admin/lead-pool", data); return r.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/lead-pool"] }); setLeadPoolDialogOpen(false); toast({ title: "Lead added!" }); },
  });

  const updateLeadMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => { const r = await apiRequest("PATCH", `/api/admin/lead-pool/${id}`, data); return r.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/lead-pool"] }); setSelectedPoolLead(null); toast({ title: "Lead updated!" }); },
  });

  const deleteLeadMutation = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/admin/lead-pool/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/lead-pool"] }); toast({ title: "Lead removed" }); },
  });

  const assignLeadMutation = useMutation({
    mutationFn: async ({ id, assignedTo }: { id: string; assignedTo: string }) => { const r = await apiRequest("POST", `/api/admin/lead-pool/${id}/assign`, { assignedTo }); return r.json(); },
    onSuccess: (data) => { queryClient.invalidateQueries({ queryKey: ["/api/admin/lead-pool"] }); setSelectedPoolLead(data); toast({ title: "Lead assigned!" }); },
  });

  const conciergeLeadMutation = useMutation({
    mutationFn: async (id: string) => { const r = await apiRequest("POST", `/api/admin/lead-pool/${id}/concierge`, {}); return r.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/lead-pool"] }); setSelectedPoolLead(null); toast({ title: "Routed to Concierge!" }); },
  });

  const convertLeadMutation = useMutation({
    mutationFn: async (id: string) => { const r = await apiRequest("POST", `/api/admin/lead-pool/${id}/convert`, {}); return r.json(); },
    onSuccess: (data) => { queryClient.invalidateQueries({ queryKey: ["/api/admin/lead-pool"] }); toast({ title: data.created ? "Client created from lead!" : "Lead matched to existing client!" }); },
  });

  // Vendor contracts
  const [vendorDialogOpen, setVendorDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<any>(null);
  const [vendorForm, setVendorForm] = useState({ vendorName: "", vendorType: "boutique_hotel", contactName: "", contactEmail: "", contactPhone: "", website: "", destination: "", contractValue: "", commissionRate: "10", status: "pending", notes: "" });

  const { data: vendors, isLoading: vendorsLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/vendors"],
  });

  const createVendorMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/admin/vendors", data); return r.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/vendors"] }); setVendorDialogOpen(false); toast({ title: "Vendor added!" }); },
  });

  const updateVendorMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => { const r = await apiRequest("PATCH", `/api/admin/vendors/${id}`, data); return r.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/vendors"] }); setVendorDialogOpen(false); setEditingVendor(null); toast({ title: "Vendor updated!" }); },
  });

  const deleteVendorMutation = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/admin/vendors/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/vendors"] }); toast({ title: "Vendor removed" }); },
  });

  // Deal Publisher
  const [dealDialogOpen, setDealDialogOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<any>(null);
  const [dealForm, setDealForm] = useState({ title: "", dealType: "boutique", vendorName: "", destination: "", originalPrice: "", discountedPrice: "", discountPercent: "", description: "", featuredImage: "", affiliateLink: "", status: "draft", validFrom: "", validTo: "" });

  const { data: dealsPublisher, isLoading: dealsPublisherLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/deals-publisher"],
  });

  const createDealMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/admin/deals-publisher", data); return r.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/deals-publisher"] }); setDealDialogOpen(false); toast({ title: "Deal published!" }); },
  });

  const updateDealMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => { const r = await apiRequest("PATCH", `/api/admin/deals-publisher/${id}`, data); return r.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/deals-publisher"] }); setDealDialogOpen(false); setEditingDeal(null); toast({ title: "Deal updated!" }); },
  });

  const deleteDealMutation = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/admin/deals-publisher/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/deals-publisher"] }); toast({ title: "Deal removed" }); },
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

  const { data: adminAgents, isLoading: agentsLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/agents"],
  });

  const createAgentMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/admin/agents", data); return r.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      setAgentForm({ firstName: "", lastName: "", areaCode: "", password: "", confirmPassword: "" });
      toast({ title: "Agent created! They can now log in." });
    },
    onError: (e: any) => { toast({ title: "Failed to create agent", variant: "destructive" }); },
  });

  const deleteAgentMutation = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/admin/agents/${id}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] }); setSelectedAgent(null); toast({ title: "Agent removed" }); },
  });

  const { data: agentMissionsData, isLoading: agentMissionsLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/agents", selectedAgent?.id, "missions"],
    enabled: !!selectedAgent,
  });
  const { data: agentTierHistoryData } = useQuery<any[]>({
    queryKey: ["/api/admin/agents", selectedAgent?.id, "tier-history"],
    enabled: !!selectedAgent,
  });
  const { data: agentActionLogsData } = useQuery<any[]>({
    queryKey: ["/api/admin/agents", selectedAgent?.id, "logs"],
    enabled: !!selectedAgent,
  });

  const createMissionMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", `/api/admin/agents/${data.agentId}/missions`, data); return r.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents", selectedAgent?.id, "missions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      setMissionDialogOpen(false);
      setMissionForm({ clientName: "", title: "", description: "", complexity: "simple", clientClass: "standard", notes: "" });
      toast({ title: "Mission assigned!" });
    },
    onError: () => toast({ title: "Failed to assign mission", variant: "destructive" }),
  });

  const completeMissionMutation = useMutation({
    mutationFn: async (data: any) => { const { id, ...rest } = data; const r = await apiRequest("PATCH", `/api/admin/missions/${id}`, rest); return r.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents", selectedAgent?.id, "missions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      setCompleteMissionOpen(false); setSelectedMission(null);
      toast({ title: "Mission completed!" });
    },
    onError: () => toast({ title: "Failed to complete mission", variant: "destructive" }),
  });

  const deleteMissionMutation = useMutation({
    mutationFn: async (id: string) => { await apiRequest("DELETE", `/api/admin/missions/${id}`); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents", selectedAgent?.id, "missions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      toast({ title: "Mission removed" });
    },
  });

  const evaluateTierMutation = useMutation({
    mutationFn: async (agentId: string) => { const r = await apiRequest("POST", `/api/admin/agents/${agentId}/evaluate-tier`); return r.json(); },
    onSuccess: (data) => {
      setTierEvalResult({ ...data, agentId: selectedAgent?.id });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents", selectedAgent?.id, "tier-history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents", selectedAgent?.id, "logs"] });
      if (data.promoted) toast({ title: `🎉 Promoted to Tier ${data.toTier} ${data.toTierName}!` });
      else toast({ title: "Not yet ready for promotion. Keep earning!" });
    },
    onError: () => toast({ title: "Evaluation failed", variant: "destructive" }),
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

  const getCategoryColor = (cat: string) => {
    const map: Record<string, string> = { flight: "text-sky-600", hotel: "text-violet-600", dining: "text-amber-600", activity: "text-emerald-600", transport: "text-slate-500", wellness: "text-teal-600", shopping: "text-pink-600" };
    return map[cat] || "text-muted-foreground";
  };
  const getCategoryBg = (cat: string) => {
    const map: Record<string, string> = { flight: "bg-sky-50", hotel: "bg-violet-50", dining: "bg-amber-50", activity: "bg-emerald-50", transport: "bg-slate-100", wellness: "bg-teal-50", shopping: "bg-pink-50" };
    return map[cat] || "bg-muted/50";
  };
  const getCategoryDot = (cat: string) => {
    const map: Record<string, string> = { flight: "bg-sky-400", hotel: "bg-violet-400", dining: "bg-amber-400", activity: "bg-emerald-400", transport: "bg-slate-400", wellness: "bg-teal-400", shopping: "bg-pink-400" };
    return map[cat] || "bg-muted-foreground";
  };

  // ─── Big Cat Tier Helpers ────────────────────────────────────────────────
  const getTierName = (t: number) => ({ 1: "Cheetah", 2: "Cougar", 3: "Leopard", 4: "Lion", 5: "Jaguar", 6: "Tiger" } as Record<number,string>)[t] || "Cheetah";
  const getTierEmoji = (t: number) => ({ 1: "🐆", 2: "🐾", 3: "🐈", 4: "🦁", 5: "🐆", 6: "🐯" } as Record<number,string>)[t] || "🐆";
  const getTierColor = (t: number) => (["","text-emerald-600","text-teal-600","text-blue-600","text-violet-600","text-amber-600","text-red-600"] as string[])[t] || "text-emerald-600";
  const getTierBg = (t: number) => (["","bg-emerald-50","bg-teal-50","bg-blue-50","bg-violet-50","bg-amber-50","bg-red-50"] as string[])[t] || "bg-emerald-50";
  const getTierBorder = (t: number) => (["","border-emerald-300","border-teal-300","border-blue-300","border-violet-300","border-amber-300","border-red-300"] as string[])[t] || "border-emerald-300";
  const getTierGradient = (t: number) => (["","from-emerald-500 to-green-600","from-teal-500 to-cyan-600","from-blue-500 to-indigo-600","from-violet-500 to-purple-600","from-amber-500 to-orange-500","from-red-500 to-rose-600"] as string[])[t] || "from-emerald-500 to-green-600";
  const TIER_HARD_CAPS: Record<number,number> = { 1:5, 2:7, 3:10, 4:15, 5:18, 6:22 };
  const TIER_PROMOTION_RULES = [
    { fromTier:1, minMissions:10, minSuccess:0.75, minRating:4.0 },
    { fromTier:2, minMissions:25, minSuccess:0.80, minRating:4.2 },
    { fromTier:3, minMissions:50, minSuccess:0.85, minRating:4.4 },
    { fromTier:4, minMissions:100, minSuccess:0.90, minRating:4.6 },
    { fromTier:5, minMissions:250, minSuccess:0.95, minRating:4.8 },
  ];
  const getAgentStatusBadge = (s: string) => {
    if (s === "active") return <Badge className="bg-green-50 text-green-700 border-green-200 text-[10px] px-1.5">Active</Badge>;
    if (s === "on_leave") return <Badge variant="secondary" className="text-[10px]">On Leave</Badge>;
    if (s === "soft_warn") return <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200 text-[10px] px-1.5">⚠ Warn</Badge>;
    if (s === "temp_cap") return <Badge className="bg-orange-50 text-orange-700 border-orange-200 text-[10px] px-1.5">Capped</Badge>;
    if (s === "deactivated") return <Badge variant="destructive" className="text-[10px]">Deactivated</Badge>;
    return <Badge variant="outline" className="text-[10px]">{s}</Badge>;
  };
  const getMissionStatusBadge = (s: string) => {
    if (s === "active") return <Badge className="bg-blue-50 text-blue-600 border-blue-200 text-[10px] px-1.5">Active</Badge>;
    if (s === "completed") return <Badge className="bg-green-50 text-green-600 border-green-200 text-[10px] px-1.5">Done</Badge>;
    if (s === "failed") return <Badge variant="destructive" className="text-[10px] px-1.5">Failed</Badge>;
    return <Badge variant="outline" className="text-[10px]">{s}</Badge>;
  };
  const getMissionComplexityBadge = (c: string) => {
    const cls = { simple: "bg-slate-50 text-slate-500 border-slate-200", medium: "bg-blue-50 text-blue-600 border-blue-200", complex: "bg-violet-50 text-violet-600 border-violet-200" } as Record<string,string>;
    return <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium border ${cls[c] || ""}`}>{c}</span>;
  };
  const getMissionClassBadge = (c: string) => {
    const cls = { budget: "text-slate-500", standard: "text-blue-500", premium: "text-violet-500", vip: "text-amber-600 font-bold" } as Record<string,string>;
    return <span className={`text-[10px] ${cls[c] || ""}`}>{c.toUpperCase()}</span>;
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
          <TabsList className="h-auto flex-wrap gap-1 p-1">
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
            <TabsTrigger value="dream-to-deal" data-testid="tab-dream-to-deal">
              <Sparkles className="w-4 h-4 mr-2" />
              Dream to Deal
            </TabsTrigger>
            <TabsTrigger value="yul-discovery" data-testid="tab-yul-discovery">
              <Search className="w-4 h-4 mr-2" />
              Yul Discovery
            </TabsTrigger>
            <TabsTrigger value="clock" data-testid="tab-clock">
              <Bell className="w-4 h-4 mr-2" />
              Clock & Reminders
            </TabsTrigger>
            <TabsTrigger value="leadshark" data-testid="tab-leadshark">
              <Target className="w-4 h-4 mr-2" />
              LeadShark
            </TabsTrigger>
            <TabsTrigger value="lead-pool" data-testid="tab-lead-pool">
              <Users className="w-4 h-4 mr-2" />
              Lead Pool
            </TabsTrigger>
            <TabsTrigger value="deal-publisher" data-testid="tab-deal-publisher">
              <Tag className="w-4 h-4 mr-2" />
              Deal Publisher
            </TabsTrigger>
            <TabsTrigger value="erp" data-testid="tab-erp">
              <Building2 className="w-4 h-4 mr-2" />
              ERP / Vendors
            </TabsTrigger>
            <TabsTrigger value="agents" data-testid="tab-agents">
              <UserCheck className="w-4 h-4 mr-2" />
              Agents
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
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        const res = await apiRequest("POST", "/api/admin/blog/seed", {});
                        const data = await res.json();
                        if (data.seeded > 0) {
                          toast({ title: `Seeded ${data.seeded} sample posts!`, description: "Reload the blog tab to see them." });
                          queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
                        } else {
                          toast({ title: "Blog already has posts", description: data.message });
                        }
                      } catch (e: any) {
                        toast({ title: "Seed failed", description: e.message, variant: "destructive" });
                      }
                    }}
                    data-testid="button-seed-blog"
                  >
                    <Sparkles className="w-4 h-4 mr-1" />
                    Seed Sample Posts
                  </Button>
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
                </div>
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

                  <div className="border-t pt-4 mt-4">
                    <Label className="flex items-center gap-2 mb-2">
                      <Instagram className="w-4 h-4" />
                      Scrape Inspiration
                    </Label>
                    <div className="space-y-2">
                      <Input
                        placeholder="@natgeotravel or #balitravel"
                        value={instagramForm.search}
                        onChange={(e) => setInstagramForm({ ...instagramForm, search: e.target.value })}
                        data-testid="input-dream-instagram"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={async () => {
                          if (!instagramForm.search.trim()) return;
                          setInstagramLoading(true);
                          try {
                            const response = await fetch("/api/admin/instagram/scrape", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                search: instagramForm.search,
                                searchType: instagramForm.search.startsWith("@") ? "user" : "hashtag",
                                resultsLimit: 12
                              })
                            });
                            const data = await response.json();
                            if (data.results) {
                              setInstagramResults(data.results);
                              toast({ title: "Scraped!", description: `Found ${data.results.length} posts` });
                            } else if (data.error) {
                              toast({ title: "Error", description: data.error, variant: "destructive" });
                            }
                          } catch (error: any) {
                            toast({ title: "Scrape failed", description: error.message, variant: "destructive" });
                          } finally {
                            setInstagramLoading(false);
                          }
                        }}
                        disabled={instagramLoading || !instagramForm.search.trim()}
                        data-testid="button-dream-scrape"
                      >
                        {instagramLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Instagram className="w-4 h-4 mr-1" />}
                        Scrape
                      </Button>
                    </div>
                  </div>

                  {instagramResults.length > 0 && (
                    <div className="border-t pt-4 mt-4">
                      <Label className="flex items-center gap-2 mb-2">
                        Scraped Images ({instagramResults.length})
                      </Label>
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

          <TabsContent value="yul-discovery">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    Endpoint Maximizer
                  </CardTitle>
                  <CardDescription>
                    AI-optimized flight and content discovery
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Bandit Status</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        setDiscoveryLoading(true);
                        try {
                          const res = await apiRequest("GET", "/api/admin/yul/status");
                          const data = await res.json();
                          setDiscoveryStatus(data);
                        } catch (err: any) {
                          toast({ title: "Error", description: err.message, variant: "destructive" });
                        } finally {
                          setDiscoveryLoading(false);
                        }
                      }}
                      disabled={discoveryLoading}
                      data-testid="button-refresh-status"
                    >
                      {discoveryLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refresh"}
                    </Button>
                  </div>

                  {discoveryStatus && (
                    <div className="space-y-3 p-3 bg-muted/50 rounded-md text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">SerpAPI:</span>
                        <Badge variant={discoveryStatus.api_keys?.serpapi ? "default" : "destructive"}>
                          {discoveryStatus.api_keys?.serpapi ? "Connected" : "Not configured"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Apify:</span>
                        <Badge variant={discoveryStatus.api_keys?.apify ? "default" : "destructive"}>
                          {discoveryStatus.api_keys?.apify ? "Connected" : "Not configured"}
                        </Badge>
                      </div>
                      {discoveryStatus.usage && (
                        <div className="pt-2 border-t space-y-1">
                          <p className="text-xs text-muted-foreground">
                            Today: {discoveryStatus.usage.serpapi_calls} flight searches, {discoveryStatus.usage.apify_calls} Instagram scrapes
                          </p>
                          {discoveryStatus.usage.best_flight_deal && (
                            <p className="text-xs text-green-600">
                              Best deal: ${discoveryStatus.usage.best_flight_deal.price} ({discoveryStatus.usage.best_flight_deal.route})
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="border-t pt-4">
                    <Button
                      className="w-full"
                      onClick={async () => {
                        setDiscoveryLoading(true);
                        try {
                          const res = await apiRequest("POST", "/api/admin/yul/run-step");
                          const data = await res.json();
                          setBanditResults(prev => [data, ...prev].slice(0, 10));
                          toast({ 
                            title: "Bandit step complete", 
                            description: `${data.arm_id}: ${data.details}` 
                          });
                        } catch (err: any) {
                          toast({ title: "Error", description: err.message, variant: "destructive" });
                        } finally {
                          setDiscoveryLoading(false);
                        }
                      }}
                      disabled={discoveryLoading}
                      data-testid="button-run-step"
                    >
                      {discoveryLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
                      Run Bandit Step
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                      UCB1 selects the best query to explore
                    </p>
                  </div>

                  <div className="border-t pt-4 space-y-3">
                    <Label>Direct Flight Search</Label>
                    <p className="text-xs text-muted-foreground mb-2">
                      Use 3-letter airport codes (e.g., JFK, LAX, EWR, MIA)
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        placeholder="EWR"
                        value={flightSearch.from}
                        onChange={(e) => setFlightSearch({ ...flightSearch, from: e.target.value.toUpperCase().slice(0, 3) })}
                        className="font-mono uppercase"
                        maxLength={3}
                        data-testid="input-flight-from"
                      />
                      <Input
                        placeholder="LAX"
                        value={flightSearch.to}
                        onChange={(e) => setFlightSearch({ ...flightSearch, to: e.target.value.toUpperCase().slice(0, 3) })}
                        className="font-mono uppercase"
                        maxLength={3}
                        data-testid="input-flight-to"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="date"
                        value={flightSearch.outbound}
                        onChange={(e) => setFlightSearch({ ...flightSearch, outbound: e.target.value })}
                        data-testid="input-flight-outbound"
                      />
                      <Input
                        type="date"
                        value={flightSearch.return}
                        onChange={(e) => setFlightSearch({ ...flightSearch, return: e.target.value })}
                        data-testid="input-flight-return"
                      />
                    </div>
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={async () => {
                        if (!flightSearch.from || !flightSearch.to || !flightSearch.outbound) {
                          toast({ title: "Missing fields", description: "Enter from, to, and outbound date", variant: "destructive" });
                          return;
                        }
                        setFlightLoading(true);
                        try {
                          const params = new URLSearchParams({
                            from: flightSearch.from,
                            to: flightSearch.to,
                            outbound: flightSearch.outbound,
                          });
                          if (flightSearch.return) params.set("return", flightSearch.return);
                          const res = await apiRequest("GET", `/api/admin/yul/flights?${params.toString()}`);
                          const data = await res.json();
                          setFlightResults(data);
                          toast({ title: "Flights found!", description: `${data.flights?.length || 0} options` });
                        } catch (err: any) {
                          toast({ title: "Search failed", description: err.message, variant: "destructive" });
                        } finally {
                          setFlightLoading(false);
                        }
                      }}
                      disabled={flightLoading}
                      data-testid="button-search-flights"
                    >
                      {flightLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plane className="w-4 h-4 mr-2" />}
                      Search Flights
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5 text-primary" />
                    Discovery Results
                  </CardTitle>
                  <CardDescription>
                    Live flight prices and Instagram engagement metrics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="flights" className="space-y-4">
                    <TabsList className="h-auto flex-wrap gap-1">
                      <TabsTrigger value="flights">
                        <Plane className="w-4 h-4 mr-1" />
                        Flights
                      </TabsTrigger>
                      <TabsTrigger value="bandit">
                        <Zap className="w-4 h-4 mr-1" />
                        Bandit Log
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="flights">
                      {flightResults ? (
                        <div className="space-y-4">
                          <div className="p-3 bg-muted/50 rounded-md">
                            <p className="text-sm font-medium">
                              {flightResults.query?.departure_id} → {flightResults.query?.arrival_id}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {flightResults.query?.outbound_date} 
                              {flightResults.query?.return_date && ` to ${flightResults.query.return_date}`}
                            </p>
                            {flightResults.reward && (
                              <p className="text-sm mt-2">
                                <span className="text-green-600 font-semibold">${flightResults.reward.trueTotal?.toFixed(2)}</span>
                                {" "}({flightResults.reward.stops} stops)
                              </p>
                            )}
                          </div>
                          <ScrollArea className="h-[400px]">
                            <div className="space-y-2">
                              {flightResults.flights?.slice(0, 15).map((flight: any, i: number) => (
                                <Card key={i} className="p-3">
                                  <div className="flex items-center justify-between gap-4">
                                    <div>
                                      <p className="font-medium">{flight.airline}</p>
                                      <p className="text-xs text-muted-foreground">
                                        {flight.departure_time} → {flight.arrival_time}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        {flight.stops} stop{flight.stops !== 1 ? 's' : ''} • {flight.duration_minutes ? `${Math.round(flight.duration_minutes / 60)}h` : 'Duration TBD'}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="text-lg font-bold text-primary">${flight.price}</p>
                                    </div>
                                  </div>
                                </Card>
                              ))}
                            </div>
                          </ScrollArea>
                        </div>
                      ) : (
                        <div className="text-center py-12 text-muted-foreground">
                          <Plane className="w-12 h-12 mx-auto mb-4 opacity-30" />
                          <p>No flight results yet</p>
                          <p className="text-sm">Use the search panel to find flights</p>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="bandit">
                      {banditResults.length > 0 ? (
                        <ScrollArea className="h-[400px]">
                          <div className="space-y-2">
                            {banditResults.map((result, i) => (
                              <Card key={i} className="p-3">
                                <div className="flex items-start justify-between gap-4">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <Badge variant={result.source.includes("flights") ? "default" : "secondary"}>
                                        {result.source.includes("flights") ? "Flight" : "Instagram"}
                                      </Badge>
                                      <span className="text-xs text-muted-foreground">{result.arm_id}</span>
                                    </div>
                                    <p className="text-sm mt-1">{result.details}</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      Reward: {result.reward?.toFixed(2)}
                                    </p>
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    {new Date(result.called_at).toLocaleTimeString()}
                                  </p>
                                </div>
                              </Card>
                            ))}
                          </div>
                        </ScrollArea>
                      ) : (
                        <div className="text-center py-12 text-muted-foreground">
                          <Zap className="w-12 h-12 mx-auto mb-4 opacity-30" />
                          <p>No bandit results yet</p>
                          <p className="text-sm">Click "Run Bandit Step" to explore</p>
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
              
              {/* Zero Dry Weeks Control Panel */}
              <Card className="lg:col-span-3 mt-6">
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      Zero Dry Weeks Scheduler
                    </CardTitle>
                    <CardDescription>
                      Automated daily optimization with 7-day planning
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    onClick={async () => {
                      setZdwLoading(true);
                      try {
                        const res = await apiRequest("GET", "/api/admin/yul/zdw/status");
                        const data = await res.json();
                        setZdwStatus(data);
                      } catch (err: any) {
                        toast({ title: "Error", description: err.message, variant: "destructive" });
                      } finally {
                        setZdwLoading(false);
                      }
                    }}
                    disabled={zdwLoading}
                    data-testid="button-refresh-zdw"
                  >
                    {zdwLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refresh Status"}
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Stats Panel */}
                    <Card className="bg-muted/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Daily Progress</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {zdwStatus?.stats ? (
                          <>
                            <div>
                              <div className="flex justify-between text-sm mb-1">
                                <span>Flights</span>
                                <span className="font-mono">{zdwStatus.stats.quotaStatus?.flights?.used || 0}/{zdwStatus.stats.quotaStatus?.flights?.daily || 20}</span>
                              </div>
                              <Progress value={(zdwStatus.stats.quotaStatus?.flights?.used / zdwStatus.stats.quotaStatus?.flights?.daily) * 100 || 0} className="h-2" />
                            </div>
                            <div>
                              <div className="flex justify-between text-sm mb-1">
                                <span>Instagram</span>
                                <span className="font-mono">{zdwStatus.stats.quotaStatus?.instagram?.used || 0}/{zdwStatus.stats.quotaStatus?.instagram?.daily || 20}</span>
                              </div>
                              <Progress value={(zdwStatus.stats.quotaStatus?.instagram?.used / zdwStatus.stats.quotaStatus?.instagram?.daily) * 100 || 0} className="h-2" />
                            </div>
                            <div className="pt-2 border-t text-xs text-muted-foreground space-y-1">
                              <p>Explorations: {zdwStatus.stats.todayExplorations || 0}</p>
                              <p>Exploitations: {zdwStatus.stats.todayExploitations || 0}</p>
                            </div>
                          </>
                        ) : (
                          <p className="text-sm text-muted-foreground">Click Refresh to load status</p>
                        )}
                      </CardContent>
                    </Card>
                    
                    {/* Arm Health */}
                    <Card className="bg-muted/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Arm Health</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {zdwStatus?.armHealth ? (
                          <>
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Status:</span>
                              <Badge variant={zdwStatus.armHealth.needsInjection ? "destructive" : "default"}>
                                {zdwStatus.armHealth.needsInjection ? "Needs Injection" : "Healthy"}
                              </Badge>
                            </div>
                            {zdwStatus.armHealth.lowPerformingCount > 0 && (
                              <p className="text-sm text-amber-600">
                                {zdwStatus.armHealth.lowPerformingCount} underperforming arms
                              </p>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full mt-2"
                              onClick={async () => {
                                setZdwLoading(true);
                                try {
                                  const res = await apiRequest("POST", "/api/admin/yul/zdw/check-health");
                                  const data = await res.json();
                                  if (data.injectedArms?.length > 0) {
                                    toast({ 
                                      title: "Arms Injected", 
                                      description: `Added ${data.injectedArms.length} new arms` 
                                    });
                                  } else {
                                    toast({ title: "All Clear", description: data.message });
                                  }
                                } catch (err: any) {
                                  toast({ title: "Error", description: err.message, variant: "destructive" });
                                } finally {
                                  setZdwLoading(false);
                                }
                              }}
                              disabled={zdwLoading}
                              data-testid="button-check-health"
                            >
                              Check & Auto-Inject
                            </Button>
                          </>
                        ) : (
                          <p className="text-sm text-muted-foreground">No health data yet</p>
                        )}
                      </CardContent>
                    </Card>
                    
                    {/* Quick Actions */}
                    <Card className="bg-muted/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Quick Actions</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <Button
                          className="w-full"
                          onClick={async () => {
                            setZdwLoading(true);
                            try {
                              const res = await apiRequest("POST", "/api/admin/yul/zdw/plan");
                              const data = await res.json();
                              setWeeklyPlan(data.plans);
                              toast({ 
                                title: "Plan Generated", 
                                description: `Created 7-day plan with ${data.plans?.reduce((a: number, p: any) => a + p.totalAllocations, 0)} allocations` 
                              });
                            } catch (err: any) {
                              toast({ title: "Error", description: err.message, variant: "destructive" });
                            } finally {
                              setZdwLoading(false);
                            }
                          }}
                          disabled={zdwLoading}
                          data-testid="button-generate-plan"
                        >
                          {zdwLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Calendar className="w-4 h-4 mr-2" />}
                          Generate 7-Day Plan
                        </Button>
                        
                        <Button
                          variant="secondary"
                          className="w-full"
                          onClick={async () => {
                            setZdwLoading(true);
                            try {
                              const res = await apiRequest("POST", "/api/admin/yul/zdw/execute-next");
                              const data = await res.json();
                              if (data.success) {
                                toast({ 
                                  title: "Executed", 
                                  description: `${data.allocation?.armId}: reward ${data.reward?.toFixed(2)}` 
                                });
                              } else {
                                toast({ title: "No Allocations", description: data.message });
                              }
                              // Refresh status
                              const statusRes = await apiRequest("GET", "/api/admin/yul/zdw/status");
                              setZdwStatus(await statusRes.json());
                            } catch (err: any) {
                              toast({ title: "Error", description: err.message, variant: "destructive" });
                            } finally {
                              setZdwLoading(false);
                            }
                          }}
                          disabled={zdwLoading}
                          data-testid="button-execute-next"
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Execute Next
                        </Button>
                        
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={async () => {
                            setZdwLoading(true);
                            try {
                              const res = await apiRequest("POST", "/api/admin/yul/zdw/execute-batch", { count: 5 });
                              const data = await res.json();
                              toast({ 
                                title: "Batch Complete", 
                                description: `Executed ${data.executed} allocations` 
                              });
                              const statusRes = await apiRequest("GET", "/api/admin/yul/zdw/status");
                              setZdwStatus(await statusRes.json());
                            } catch (err: any) {
                              toast({ title: "Error", description: err.message, variant: "destructive" });
                            } finally {
                              setZdwLoading(false);
                            }
                          }}
                          disabled={zdwLoading}
                          data-testid="button-execute-batch"
                        >
                          Run Batch (5)
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* Weekly Plan Preview */}
                  {weeklyPlan && (
                    <div className="mt-6">
                      <h4 className="text-sm font-medium mb-3">Weekly Plan Preview</h4>
                      <div className="grid grid-cols-7 gap-2">
                        {weeklyPlan.map((day: any, i: number) => (
                          <Card key={i} className="p-3 text-center">
                            <p className="text-xs font-medium mb-1">
                              {new Date(day.date).toLocaleDateString("en-US", { weekday: "short" })}
                            </p>
                            <p className="text-lg font-bold">{day.totalAllocations}</p>
                            <div className="text-xs text-muted-foreground">
                              <p>{day.flights} flights</p>
                              <p>{day.instagram} insta</p>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="clock">
            <Card>
              <CardContent className="pt-6">
                <VirtualClock trips={(trips || []).map(trip => ({
                  ...trip,
                  client: clients?.find(c => c.id === trip.clientId)
                }))} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leadshark">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2" data-testid="heading-leadshark">
                    <Target className="w-6 h-6 text-primary" />
                    LeadShark B2B Engine
                  </h2>
                  <p className="text-sm text-muted-foreground">Autonomous lead generation via Apify scrapers with UCB1 scoring</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      setLeadSharkLoading(true);
                      try {
                        const res = await apiRequest("GET", "/api/admin/leadshark/status");
                        const data = await res.json();
                        setLeadSharkStatus(data);
                        setLeadSharkStats(data.leadStats);
                      } catch (e: any) {
                        toast({ title: "Error", description: e.message, variant: "destructive" });
                      } finally {
                        setLeadSharkLoading(false);
                      }
                    }}
                    disabled={leadSharkLoading}
                    data-testid="button-leadshark-refresh-status"
                  >
                    {leadSharkLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <RefreshCw className="w-4 h-4 mr-1" />}
                    Refresh Status
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      setLeadSharkLeadsLoading(true);
                      try {
                        const params = new URLSearchParams();
                        if (leadSharkFilter.source) params.set("source", leadSharkFilter.source);
                        const res = await apiRequest("GET", `/api/admin/leadshark/leads?${params}`);
                        const data = await res.json();
                        setLeadSharkLeads(data);
                        const statsRes = await apiRequest("GET", "/api/admin/leadshark/stats");
                        const statsData = await statsRes.json();
                        setLeadSharkStats(statsData);
                      } catch (e: any) {
                        toast({ title: "Error", description: e.message, variant: "destructive" });
                      } finally {
                        setLeadSharkLeadsLoading(false);
                      }
                    }}
                    disabled={leadSharkLeadsLoading}
                    data-testid="button-leadshark-load-leads"
                  >
                    {leadSharkLeadsLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Users className="w-4 h-4 mr-1" />}
                    Load Leads
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      const params = new URLSearchParams();
                      if (leadSharkFilter.source) params.set("source", leadSharkFilter.source);
                      window.open(`/api/admin/leadshark/export-csv?${params}`, "_blank");
                      toast({ title: "Exporting CSV…", description: "Your download should start shortly." });
                    }}
                    data-testid="button-leadshark-export-csv"
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    Export CSV
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      setScrapeLoading("brevo-push");
                      try {
                        const res = await apiRequest("POST", "/api/admin/leadshark/push-to-brevo", { minScore: 50 });
                        const data = await res.json();
                        toast({ title: "Pushed to Brevo", description: `${data.pushed} leads synced, ${data.failed} failed, ${data.skippedNoEmail} had no email.` });
                      } catch (e: any) {
                        toast({ title: "Brevo Push Failed", description: e.message, variant: "destructive" });
                      } finally {
                        setScrapeLoading(null);
                      }
                    }}
                    disabled={scrapeLoading === "brevo-push"}
                    data-testid="button-leadshark-push-brevo"
                  >
                    {scrapeLoading === "brevo-push" ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Mail className="w-4 h-4 mr-1" />}
                    Push to Brevo
                  </Button>
                  <Button
                    size="sm"
                    onClick={async () => {
                      setScrapeLoading("auto-batch");
                      try {
                        const res = await apiRequest("POST", "/api/admin/leadshark/auto-batch", {});
                        const data = await res.json();
                        toast({ title: "Auto-Batch Complete", description: `${data.totalLeadsCreated} total leads created across all sources.` });
                        // Reload leads
                        const leadsRes = await apiRequest("GET", "/api/admin/leadshark/leads");
                        setLeadSharkLeads(await leadsRes.json());
                        const statsRes = await apiRequest("GET", "/api/admin/leadshark/stats");
                        setLeadSharkStats(await statsRes.json());
                      } catch (e: any) {
                        toast({ title: "Auto-Batch Failed", description: e.message, variant: "destructive" });
                      } finally {
                        setScrapeLoading(null);
                      }
                    }}
                    disabled={scrapeLoading === "auto-batch"}
                    data-testid="button-leadshark-auto-batch"
                  >
                    {scrapeLoading === "auto-batch" ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Zap className="w-4 h-4 mr-1" />}
                    Run Auto-Batch
                  </Button>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card data-testid="card-leadshark-total">
                  <CardContent className="pt-4 pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Total Leads</p>
                        <p className="text-2xl font-bold" data-testid="stat-total-leads">{leadSharkStats?.total ?? "—"}</p>
                      </div>
                      <Users className="w-8 h-8 text-muted-foreground/40" />
                    </div>
                  </CardContent>
                </Card>
                <Card data-testid="card-leadshark-hot">
                  <CardContent className="pt-4 pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Hot (≥75)</p>
                        <p className="text-2xl font-bold text-red-500" data-testid="stat-hot-leads">
                          {leadSharkLeads.filter(l => (l.score || 0) >= 75).length || (leadSharkStats ? "—" : "—")}
                        </p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-red-400/40" />
                    </div>
                  </CardContent>
                </Card>
                <Card data-testid="card-leadshark-warm">
                  <CardContent className="pt-4 pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Warm (50–74)</p>
                        <p className="text-2xl font-bold text-orange-500" data-testid="stat-warm-leads">
                          {leadSharkLeads.filter(l => (l.score || 0) >= 50 && (l.score || 0) < 75).length || "—"}
                        </p>
                      </div>
                      <Target className="w-8 h-8 text-orange-400/40" />
                    </div>
                  </CardContent>
                </Card>
                <Card data-testid="card-leadshark-avg-score">
                  <CardContent className="pt-4 pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Avg Score</p>
                        <p className="text-2xl font-bold" data-testid="stat-avg-score">
                          {leadSharkStats?.avgScore ? Math.round(leadSharkStats.avgScore) : "—"}
                        </p>
                      </div>
                      <Shield className="w-8 h-8 text-muted-foreground/40" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* ZDW Daily Quota Tracker */}
              <Card data-testid="card-leadshark-zdw-quotas">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Zap className="w-4 h-4 text-yellow-500" />
                    Zero Dry Weeks — Daily Quotas
                  </CardTitle>
                  <CardDescription>Min scrapes per day to ensure continuous lead flow</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { key: "maps", label: "Google Maps", icon: MapPin, color: "bg-blue-500", target: 20 },
                      { key: "facebook", label: "Facebook", icon: Globe, color: "bg-blue-700", target: 20 },
                      { key: "upwork", label: "Upwork", icon: Building, color: "bg-green-600", target: 10 },
                      { key: "instagram", label: "Instagram", icon: Instagram, color: "bg-pink-500", target: 10 },
                    ].map(({ key, label, icon: Icon, color, target }) => {
                      const quota = leadSharkQuotas[key as keyof typeof leadSharkQuotas];
                      const pct = Math.min(100, Math.round((quota.used / target) * 100));
                      const met = quota.used >= target;
                      return (
                        <div key={key} className="space-y-1" data-testid={`quota-${key}`}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1 font-medium">
                              <Icon className="w-3 h-3" />
                              {label}
                            </span>
                            <span className={met ? "text-green-600 font-semibold" : "text-muted-foreground"} data-testid={`quota-${key}-count`}>
                              {quota.used}/{target}
                            </span>
                          </div>
                          <Progress value={pct} className="h-2" data-testid={`quota-${key}-progress`} />
                          {met && (
                            <p className="text-xs text-green-600 flex items-center gap-1" data-testid={`quota-${key}-met`}>
                              <Check className="w-3 h-3" /> Quota met
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">30% of calls reserved for exploration (new cities/categories/queries)</p>
                </CardContent>
              </Card>

              {/* Scraper Controls + Leads Table sub-tabs */}
              <Tabs value={leadSharkActiveTab} onValueChange={setLeadSharkActiveTab}>
                <TabsList className="h-auto flex-wrap gap-1">
                  <TabsTrigger value="overview" data-testid="leadshark-tab-overview">Overview</TabsTrigger>
                  <TabsTrigger value="maps" data-testid="leadshark-tab-maps">
                    <MapPin className="w-3 h-3 mr-1" />Google Maps
                  </TabsTrigger>
                  <TabsTrigger value="facebook" data-testid="leadshark-tab-facebook">
                    <Globe className="w-3 h-3 mr-1" />Facebook
                  </TabsTrigger>
                  <TabsTrigger value="upwork" data-testid="leadshark-tab-upwork">
                    <Building className="w-3 h-3 mr-1" />Upwork
                  </TabsTrigger>
                  <TabsTrigger value="instagram-following" data-testid="leadshark-tab-instagram">
                    <Instagram className="w-3 h-3 mr-1" />IG Following
                  </TabsTrigger>
                  <TabsTrigger value="pipeline" data-testid="leadshark-tab-pipeline">
                    <TrendingUp className="w-3 h-3 mr-1" />Pipeline Labs
                  </TabsTrigger>
                  <TabsTrigger value="leads-table" data-testid="leadshark-tab-leads-table">
                    <Filter className="w-3 h-3 mr-1" />All Leads
                  </TabsTrigger>
                </TabsList>

                {/* Overview */}
                <TabsContent value="overview">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card data-testid="card-leadshark-source-breakdown">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Leads by Source</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {leadSharkStats?.bySource ? (
                          <div className="space-y-2">
                            {Object.entries(leadSharkStats.bySource).map(([src, count]) => (
                              <div key={src} className="flex items-center justify-between text-sm" data-testid={`source-row-${src}`}>
                                <span className="capitalize">{src.replace("_", " ")}</span>
                                <Badge variant="secondary" data-testid={`source-count-${src}`}>{count as number}</Badge>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">Load leads to see breakdown</p>
                        )}
                      </CardContent>
                    </Card>
                    <Card data-testid="card-leadshark-status-breakdown">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Leads by Status</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {leadSharkStats?.byStatus ? (
                          <div className="space-y-2">
                            {Object.entries(leadSharkStats.byStatus).map(([status, count]) => (
                              <div key={status} className="flex items-center justify-between text-sm" data-testid={`status-row-${status}`}>
                                <span className="capitalize">{status}</span>
                                <Badge
                                  variant={status === "qualified" ? "default" : status === "contacted" ? "secondary" : "outline"}
                                  data-testid={`status-count-${status}`}
                                >{count as number}</Badge>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">Load leads to see breakdown</p>
                        )}
                      </CardContent>
                    </Card>
                    {leadSharkStatus && (
                      <Card className="md:col-span-2" data-testid="card-leadshark-api-status">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm flex items-center gap-2">
                            <Shield className="w-4 h-4" />API Status
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-3 text-sm">
                            <div className={`flex items-center gap-1 ${leadSharkStatus.apiAvailable?.apify ? "text-green-600" : "text-red-500"}`} data-testid="api-status-apify">
                              {leadSharkStatus.apiAvailable?.apify ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                              Apify {leadSharkStatus.apiAvailable?.apify ? "Connected" : "Not configured"}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </TabsContent>

                {/* Google Maps Scraper */}
                <TabsContent value="maps">
                  <Card data-testid="card-scrape-maps">
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-blue-500" />
                        Google Maps Scraper
                      </CardTitle>
                      <CardDescription>Find local businesses, extract emails/phones. Actor: compass~crawler-google-places</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="maps-search">Search Strings (comma separated)</Label>
                          <Input
                            id="maps-search"
                            value={mapsForm.searchStrings}
                            onChange={e => setMapsForm(f => ({ ...f, searchStrings: e.target.value }))}
                            placeholder="travel agency, wedding planner"
                            data-testid="input-maps-search"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="maps-location">Location</Label>
                          <Input
                            id="maps-location"
                            value={mapsForm.location}
                            onChange={e => setMapsForm(f => ({ ...f, location: e.target.value }))}
                            placeholder="Los Angeles, CA"
                            data-testid="input-maps-location"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="maps-max">Max Places per Search</Label>
                          <Input
                            id="maps-max"
                            type="number"
                            value={mapsForm.maxPlaces}
                            onChange={e => setMapsForm(f => ({ ...f, maxPlaces: parseInt(e.target.value) || 20 }))}
                            data-testid="input-maps-max"
                          />
                        </div>
                      </div>
                      <Button
                        onClick={async () => {
                          setScrapeLoading("maps");
                          try {
                            const res = await apiRequest("POST", "/api/admin/leadshark/scrape/google-maps", {
                              searchStrings: mapsForm.searchStrings.split(",").map(s => s.trim()).filter(Boolean),
                              location: mapsForm.location,
                              maxPlaces: mapsForm.maxPlaces,
                            });
                            const data = await res.json();
                            toast({ title: "Maps Scrape Complete", description: `${data.leadsCreated} leads saved. Reward: ${data.reward?.toFixed(2)}` });
                            setLeadSharkQuotas(q => ({ ...q, maps: { ...q.maps, used: q.maps.used + (data.leadsCreated || 0) } }));
                          } catch (e: any) {
                            toast({ title: "Scrape Failed", description: e.message, variant: "destructive" });
                          } finally {
                            setScrapeLoading(null);
                          }
                        }}
                        disabled={scrapeLoading === "maps"}
                        data-testid="button-scrape-maps"
                      >
                        {scrapeLoading === "maps" ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Search className="w-4 h-4 mr-2" />}
                        Run Google Maps Scrape
                      </Button>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Shield className="w-3 h-3" /> Exploration mode: 30% of runs use randomized queries for new cities/categories
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Facebook Scraper */}
                <TabsContent value="facebook">
                  <Card data-testid="card-scrape-facebook">
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Globe className="w-4 h-4 text-blue-600" />
                        Facebook Posts Scraper
                      </CardTitle>
                      <CardDescription>Extract engagement signals from Facebook pages. Actor: apify~facebook-posts-scraper</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="fb-urls">Facebook Page URLs (one per line)</Label>
                          <Textarea
                            id="fb-urls"
                            value={fbForm.urls}
                            onChange={e => setFbForm(f => ({ ...f, urls: e.target.value }))}
                            placeholder={"https://www.facebook.com/travelagency\nhttps://www.facebook.com/luxurytours"}
                            rows={4}
                            data-testid="input-fb-urls"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="fb-limit">Results Limit</Label>
                          <Input
                            id="fb-limit"
                            type="number"
                            value={fbForm.limit}
                            onChange={e => setFbForm(f => ({ ...f, limit: parseInt(e.target.value) || 50 }))}
                            data-testid="input-fb-limit"
                          />
                        </div>
                      </div>
                      <Button
                        onClick={async () => {
                          setScrapeLoading("facebook");
                          try {
                            const urls = fbForm.urls.split("\n").map(s => s.trim()).filter(Boolean);
                            const res = await apiRequest("POST", "/api/admin/leadshark/scrape/facebook", {
                              urls,
                              limit: fbForm.limit,
                            });
                            const data = await res.json();
                            toast({ title: "Facebook Scrape Complete", description: `${data.leadsCreated} leads saved` });
                            setLeadSharkQuotas(q => ({ ...q, facebook: { ...q.facebook, used: q.facebook.used + (data.leadsCreated || 0) } }));
                          } catch (e: any) {
                            toast({ title: "Scrape Failed", description: e.message, variant: "destructive" });
                          } finally {
                            setScrapeLoading(null);
                          }
                        }}
                        disabled={scrapeLoading === "facebook" || !fbForm.urls.trim()}
                        data-testid="button-scrape-facebook"
                      >
                        {scrapeLoading === "facebook" ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Globe className="w-4 h-4 mr-2" />}
                        Run Facebook Scrape
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Upwork Scraper */}
                <TabsContent value="upwork">
                  <Card data-testid="card-scrape-upwork">
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Building className="w-4 h-4 text-green-600" />
                        Upwork Job Scraper
                      </CardTitle>
                      <CardDescription>Mine B2B prospects from fresh job postings. Actor: neatrat~upwork-job-scraper</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="upwork-keywords">Keywords (comma separated)</Label>
                          <Input
                            id="upwork-keywords"
                            value={upworkForm.keywords}
                            onChange={e => setUpworkForm(f => ({ ...f, keywords: e.target.value }))}
                            placeholder="travel planning, corporate travel, event planning"
                            data-testid="input-upwork-keywords"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="upwork-category">Category (optional)</Label>
                          <Input
                            id="upwork-category"
                            value={upworkForm.category}
                            onChange={e => setUpworkForm(f => ({ ...f, category: e.target.value }))}
                            placeholder="e.g. Sales & Marketing"
                            data-testid="input-upwork-category"
                          />
                        </div>
                      </div>
                      <Button
                        onClick={async () => {
                          setScrapeLoading("upwork");
                          try {
                            const res = await apiRequest("POST", "/api/admin/leadshark/scrape/upwork", {
                              keywords: upworkForm.keywords.split(",").map(s => s.trim()).filter(Boolean),
                              category: upworkForm.category || undefined,
                            });
                            const data = await res.json();
                            toast({ title: "Upwork Scrape Complete", description: `${data.leadsCreated} leads saved` });
                            setLeadSharkQuotas(q => ({ ...q, upwork: { ...q.upwork, used: q.upwork.used + (data.leadsCreated || 0) } }));
                          } catch (e: any) {
                            toast({ title: "Scrape Failed", description: e.message, variant: "destructive" });
                          } finally {
                            setScrapeLoading(null);
                          }
                        }}
                        disabled={scrapeLoading === "upwork"}
                        data-testid="button-scrape-upwork"
                      >
                        {scrapeLoading === "upwork" ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Building className="w-4 h-4 mr-2" />}
                        Run Upwork Scrape (Posted in 24h)
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Instagram Following Scraper */}
                <TabsContent value="instagram-following">
                  <Card data-testid="card-scrape-instagram-following">
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Instagram className="w-4 h-4 text-pink-500" />
                        Instagram Following Scraper
                      </CardTitle>
                      <CardDescription>Map influencer networks → business leads. Actor: louisdeconinck~instagram-following-scraper</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="ig-usernames">Instagram Usernames (comma separated, no @)</Label>
                        <Input
                          id="ig-usernames"
                          value={igForm.usernames}
                          onChange={e => setIgForm(f => ({ ...f, usernames: e.target.value }))}
                          placeholder="natgeotravel,lonelyplanet,luxurytraveladvisor"
                          data-testid="input-ig-usernames"
                        />
                      </div>
                      <Button
                        onClick={async () => {
                          setScrapeLoading("instagram-following");
                          try {
                            const res = await apiRequest("POST", "/api/admin/leadshark/scrape/instagram-following", {
                              usernames: igForm.usernames.split(",").map(s => s.trim().replace("@", "")).filter(Boolean),
                            });
                            const data = await res.json();
                            toast({ title: "Instagram Scrape Complete", description: `${data.leadsCreated} leads saved` });
                            setLeadSharkQuotas(q => ({ ...q, instagram: { ...q.instagram, used: q.instagram.used + (data.leadsCreated || 0) } }));
                          } catch (e: any) {
                            toast({ title: "Scrape Failed", description: e.message, variant: "destructive" });
                          } finally {
                            setScrapeLoading(null);
                          }
                        }}
                        disabled={scrapeLoading === "instagram-following"}
                        data-testid="button-scrape-instagram-following"
                      >
                        {scrapeLoading === "instagram-following" ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Instagram className="w-4 h-4 mr-2" />}
                        Run Instagram Following Scrape
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Pipeline Labs Scraper */}
                <TabsContent value="pipeline">
                  <Card data-testid="card-scrape-pipeline">
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-purple-500" />
                        Pipeline Labs Lead Scraper
                      </CardTitle>
                      <CardDescription>Apollo/ZoomInfo/Lusha data — emails, LinkedIn, verified contacts. Actor: pipelinelabs~lead-scraper-apollo-zoominfo-lusha</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="pipeline-keywords">Keywords</Label>
                          <Input
                            id="pipeline-keywords"
                            value={pipelineForm.keywords}
                            onChange={e => setPipelineForm(f => ({ ...f, keywords: e.target.value }))}
                            placeholder="travel, luxury, corporate"
                            data-testid="input-pipeline-keywords"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="pipeline-jobtitle">Job Title Filter</Label>
                          <Input
                            id="pipeline-jobtitle"
                            value={pipelineForm.jobTitle}
                            onChange={e => setPipelineForm(f => ({ ...f, jobTitle: e.target.value }))}
                            placeholder="Travel Manager, VP Events"
                            data-testid="input-pipeline-jobtitle"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="pipeline-industry">Industry</Label>
                          <Input
                            id="pipeline-industry"
                            value={pipelineForm.industry}
                            onChange={e => setPipelineForm(f => ({ ...f, industry: e.target.value }))}
                            placeholder="Hospitality, Events"
                            data-testid="input-pipeline-industry"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="pipeline-location">Location</Label>
                          <Input
                            id="pipeline-location"
                            value={pipelineForm.location}
                            onChange={e => setPipelineForm(f => ({ ...f, location: e.target.value }))}
                            placeholder="United States"
                            data-testid="input-pipeline-location"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="pipeline-limit">Limit</Label>
                          <Input
                            id="pipeline-limit"
                            type="number"
                            value={pipelineForm.limit}
                            onChange={e => setPipelineForm(f => ({ ...f, limit: parseInt(e.target.value) || 50 }))}
                            data-testid="input-pipeline-limit"
                          />
                        </div>
                      </div>
                      <Button
                        onClick={async () => {
                          setScrapeLoading("pipeline");
                          try {
                            const res = await apiRequest("POST", "/api/admin/leadshark/scrape/pipeline-labs", {
                              keywords: pipelineForm.keywords.split(",").map(s => s.trim()).filter(Boolean),
                              jobTitle: pipelineForm.jobTitle || undefined,
                              industry: pipelineForm.industry || undefined,
                              location: pipelineForm.location || undefined,
                              limit: pipelineForm.limit,
                            });
                            const data = await res.json();
                            toast({ title: "Pipeline Labs Scrape Complete", description: `${data.leadsCreated} leads saved` });
                          } catch (e: any) {
                            toast({ title: "Scrape Failed", description: e.message, variant: "destructive" });
                          } finally {
                            setScrapeLoading(null);
                          }
                        }}
                        disabled={scrapeLoading === "pipeline"}
                        data-testid="button-scrape-pipeline"
                      >
                        {scrapeLoading === "pipeline" ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <TrendingUp className="w-4 h-4 mr-2" />}
                        Run Pipeline Labs Scrape
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* All Leads Table */}
                <TabsContent value="leads-table">
                  <Card data-testid="card-leadshark-leads-table">
                    <CardHeader>
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                          <CardTitle className="text-base">Lead Pipeline</CardTitle>
                          <CardDescription>{leadSharkLeads.length} leads loaded</CardDescription>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <Select
                            value={leadSharkFilter.source || "all"}
                            onValueChange={v => setLeadSharkFilter(f => ({ ...f, source: v === "all" ? "" : v }))}
                          >
                            <SelectTrigger className="w-40" data-testid="select-leads-source-filter">
                              <SelectValue placeholder="All Sources" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Sources</SelectItem>
                              <SelectItem value="google_maps">Google Maps</SelectItem>
                              <SelectItem value="facebook">Facebook</SelectItem>
                              <SelectItem value="upwork">Upwork</SelectItem>
                              <SelectItem value="instagram">Instagram</SelectItem>
                              <SelectItem value="pipeline_labs">Pipeline Labs</SelectItem>
                            </SelectContent>
                          </Select>
                          <Select
                            value={leadSharkFilter.tier || "all"}
                            onValueChange={v => setLeadSharkFilter(f => ({ ...f, tier: v === "all" ? "" : v }))}
                          >
                            <SelectTrigger className="w-36" data-testid="select-leads-tier-filter">
                              <SelectValue placeholder="All Tiers" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Tiers</SelectItem>
                              <SelectItem value="hot">Hot (≥75)</SelectItem>
                              <SelectItem value="warm">Warm (50–74)</SelectItem>
                              <SelectItem value="cold">Cold (&lt;50)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      {leadSharkLeadsLoading ? (
                        <div className="flex items-center justify-center py-12" data-testid="leads-loading">
                          <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        </div>
                      ) : leadSharkLeads.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground" data-testid="leads-empty">
                          <Target className="w-8 h-8 mx-auto mb-2 opacity-30" />
                          <p className="text-sm">No leads loaded. Run a scraper or click "Load Leads".</p>
                        </div>
                      ) : (
                        <ScrollArea className="max-h-[500px]">
                          <Table data-testid="table-leads">
                            <TableHeader>
                              <TableRow>
                                <TableHead>Company</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Source</TableHead>
                                <TableHead>Score</TableHead>
                                <TableHead>Tier</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {leadSharkLeads
                                .filter(lead => {
                                  if (leadSharkFilter.source && lead.source !== leadSharkFilter.source) return false;
                                  if (leadSharkFilter.tier === "hot" && (lead.score || 0) < 75) return false;
                                  if (leadSharkFilter.tier === "warm" && ((lead.score || 0) < 50 || (lead.score || 0) >= 75)) return false;
                                  if (leadSharkFilter.tier === "cold" && (lead.score || 0) >= 50) return false;
                                  return true;
                                })
                                .map((lead, i) => {
                                  const score = lead.score || 0;
                                  const tier = score >= 75 ? "hot" : score >= 50 ? "warm" : "cold";
                                  const tierColor = tier === "hot" ? "text-red-500" : tier === "warm" ? "text-orange-500" : "text-muted-foreground";
                                  return (
                                    <TableRow key={lead.id || i} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedLead(lead)} data-testid={`lead-row-${lead.id || i}`}>
                                      <TableCell className="font-medium" data-testid={`lead-company-${lead.id || i}`}>
                                        <div className="flex items-center gap-1">
                                          <Building className="w-3 h-3 text-muted-foreground" />
                                          {lead.company || "—"}
                                        </div>
                                        {lead.city && <p className="text-xs text-muted-foreground">{lead.city}{lead.state ? `, ${lead.state}` : ""}</p>}
                                      </TableCell>
                                      <TableCell data-testid={`lead-contact-${lead.id || i}`}>
                                        <div className="space-y-0.5">
                                          {lead.contactName && <p className="text-xs font-medium">{lead.contactName}</p>}
                                          {lead.email && (
                                            <p className="text-xs flex items-center gap-1 text-muted-foreground">
                                              <Mail className="w-3 h-3" />{lead.email}
                                            </p>
                                          )}
                                          {lead.phone && (
                                            <p className="text-xs flex items-center gap-1 text-muted-foreground">
                                              <Phone className="w-3 h-3" />{lead.phone}
                                            </p>
                                          )}
                                        </div>
                                      </TableCell>
                                      <TableCell>
                                        <Badge variant="outline" className="text-xs capitalize" data-testid={`lead-source-${lead.id || i}`}>
                                          {lead.source?.replace("_", " ")}
                                        </Badge>
                                      </TableCell>
                                      <TableCell>
                                        <span className={`font-bold text-sm ${tierColor}`} data-testid={`lead-score-${lead.id || i}`}>{score}</span>
                                        <div className="text-xs text-muted-foreground">ICP:{lead.icpScore} C:{lead.contactabilityScore}</div>
                                      </TableCell>
                                      <TableCell>
                                        <Badge
                                          variant={tier === "hot" ? "default" : tier === "warm" ? "secondary" : "outline"}
                                          className={tier === "hot" ? "bg-red-500 hover:bg-red-600" : tier === "warm" ? "bg-orange-100 text-orange-700" : ""}
                                          data-testid={`lead-tier-${lead.id || i}`}
                                        >
                                          {tier}
                                        </Badge>
                                      </TableCell>
                                      <TableCell onClick={(e) => e.stopPropagation()}>
                                        <Select
                                          value={lead.status || "new"}
                                          onValueChange={async (newStatus) => {
                                            try {
                                              await apiRequest("PATCH", `/api/admin/leadshark/leads/${lead.id}`, { status: newStatus });
                                              setLeadSharkLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: newStatus } : l));
                                              toast({ title: "Status updated" });
                                            } catch (e: any) {
                                              toast({ title: "Error", description: e.message, variant: "destructive" });
                                            }
                                          }}
                                        >
                                          <SelectTrigger className="w-28 h-7 text-xs" data-testid={`select-lead-status-${lead.id || i}`}>
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="new">New</SelectItem>
                                            <SelectItem value="enriched">Enriched</SelectItem>
                                            <SelectItem value="qualified">Qualified</SelectItem>
                                            <SelectItem value="contacted">Contacted</SelectItem>
                                            <SelectItem value="converted">Converted</SelectItem>
                                            <SelectItem value="rejected">Rejected</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </TableCell>
                                      <TableCell onClick={(e) => e.stopPropagation()}>
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          className="h-7 w-7"
                                          onClick={async (e) => {
                                            e.stopPropagation();
                                            if (!confirm("Delete this lead?")) return;
                                            try {
                                              await apiRequest("DELETE", `/api/admin/leadshark/leads/${lead.id}`);
                                              setLeadSharkLeads(prev => prev.filter(l => l.id !== lead.id));
                                              toast({ title: "Lead deleted" });
                                            } catch (e: any) {
                                              toast({ title: "Error", description: e.message, variant: "destructive" });
                                            }
                                          }}
                                          data-testid={`button-delete-lead-${lead.id || i}`}
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </Button>
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                            </TableBody>
                          </Table>
                        </ScrollArea>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </TabsContent>

          {/* ════════════ LEAD POOL TAB ════════════ */}
          <TabsContent value="lead-pool">
            <div className="space-y-4">
              {/* Stats Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Total Leads", value: (leadPoolData || []).length, icon: <Users className="w-4 h-4" />, color: "text-blue-600" },
                  { label: "New", value: (leadPoolData || []).filter((l: any) => l.status === "new").length, icon: <UserPlus className="w-4 h-4" />, color: "text-green-600" },
                  { label: "VIP", value: (leadPoolData || []).filter((l: any) => l.priority === "vip").length, icon: <Star className="w-4 h-4" />, color: "text-yellow-600" },
                  { label: "Booked", value: (leadPoolData || []).filter((l: any) => l.status === "booked").length, icon: <UserCheck className="w-4 h-4" />, color: "text-pink-600" },
                ].map((s) => (
                  <Card key={s.label}>
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className={`${s.color} bg-muted rounded-lg p-2`}>{s.icon}</div>
                      <div>
                        <p className="text-2xl font-bold">{s.value}</p>
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Filter + Add */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5 text-primary" /> Lead Pool</CardTitle>
                      <CardDescription>All incoming leads from website, affiliates, Yul, and direct</CardDescription>
                    </div>
                    <Dialog open={leadPoolDialogOpen} onOpenChange={setLeadPoolDialogOpen}>
                      <DialogTrigger asChild>
                        <Button data-testid="button-add-lead" onClick={() => setLeadForm({ name: "", email: "", phone: "", destination: "", budget: "", groupSize: "", travelDates: "", message: "", source: "website", sourceTag: "", priority: "normal" })}>
                          <Plus className="w-4 h-4 mr-2" /> Add Lead
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                        <DialogHeader><DialogTitle>Add Lead to Pool</DialogTitle></DialogHeader>
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div><label className="text-xs font-medium">Name *</label><Input value={leadForm.name} onChange={(e) => setLeadForm({...leadForm, name: e.target.value})} placeholder="Jane Smith" data-testid="input-lead-name" /></div>
                            <div><label className="text-xs font-medium">Email</label><Input value={leadForm.email} onChange={(e) => setLeadForm({...leadForm, email: e.target.value})} placeholder="jane@email.com" data-testid="input-lead-email" /></div>
                            <div><label className="text-xs font-medium">Phone</label><Input value={leadForm.phone} onChange={(e) => setLeadForm({...leadForm, phone: e.target.value})} placeholder="+1 555 0100" data-testid="input-lead-phone" /></div>
                            <div><label className="text-xs font-medium">Destination</label><Input value={leadForm.destination} onChange={(e) => setLeadForm({...leadForm, destination: e.target.value})} placeholder="Aruba" data-testid="input-lead-destination" /></div>
                            <div><label className="text-xs font-medium">Budget</label><Input value={leadForm.budget} onChange={(e) => setLeadForm({...leadForm, budget: e.target.value})} placeholder="$3,000" data-testid="input-lead-budget" /></div>
                            <div><label className="text-xs font-medium">Group Size</label><Input value={leadForm.groupSize} onChange={(e) => setLeadForm({...leadForm, groupSize: e.target.value})} placeholder="2 adults" data-testid="input-lead-group" /></div>
                          </div>
                          <div><label className="text-xs font-medium">Travel Dates</label><Input value={leadForm.travelDates} onChange={(e) => setLeadForm({...leadForm, travelDates: e.target.value})} placeholder="July 2025" data-testid="input-lead-dates" /></div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-medium">Source</label>
                              <Select value={leadForm.source} onValueChange={(v) => setLeadForm({...leadForm, source: v})}>
                                <SelectTrigger data-testid="select-lead-source"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="website">Website</SelectItem>
                                  <SelectItem value="affiliate">Affiliate</SelectItem>
                                  <SelectItem value="yul_chat">Yul Chat</SelectItem>
                                  <SelectItem value="walk_in">Walk-in</SelectItem>
                                  <SelectItem value="referral">Referral</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="text-xs font-medium">Priority</label>
                              <Select value={leadForm.priority} onValueChange={(v) => setLeadForm({...leadForm, priority: v})}>
                                <SelectTrigger data-testid="select-lead-priority"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="low">Low</SelectItem>
                                  <SelectItem value="normal">Normal</SelectItem>
                                  <SelectItem value="high">High</SelectItem>
                                  <SelectItem value="vip">VIP</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div><label className="text-xs font-medium">Source Tag (affiliate code)</label><Input value={leadForm.sourceTag} onChange={(e) => setLeadForm({...leadForm, sourceTag: e.target.value})} placeholder="INFLUENCER2025" data-testid="input-lead-sourcetag" /></div>
                          <div><label className="text-xs font-medium">Message</label><Textarea value={leadForm.message} onChange={(e) => setLeadForm({...leadForm, message: e.target.value})} placeholder="Client note or message..." className="resize-none" rows={3} data-testid="input-lead-message" /></div>
                          <Button className="w-full" disabled={createLeadMutation.isPending} onClick={() => createLeadMutation.mutate(leadForm)} data-testid="button-save-lead">
                            {createLeadMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                            Add to Lead Pool
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Filters */}
                  <div className="flex gap-2 mb-4 flex-wrap">
                    <Select value={leadPoolFilter.status} onValueChange={(v) => setLeadPoolFilter({...leadPoolFilter, status: v})}>
                      <SelectTrigger className="w-32 h-8 text-xs" data-testid="filter-lead-status"><SelectValue placeholder="Status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Status</SelectItem>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="assigned">Assigned</SelectItem>
                        <SelectItem value="concierge">Concierge</SelectItem>
                        <SelectItem value="booked">Booked</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={leadPoolFilter.priority} onValueChange={(v) => setLeadPoolFilter({...leadPoolFilter, priority: v})}>
                      <SelectTrigger className="w-32 h-8 text-xs" data-testid="filter-lead-priority"><SelectValue placeholder="Priority" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Priority</SelectItem>
                        <SelectItem value="vip">VIP</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={leadPoolFilter.source} onValueChange={(v) => setLeadPoolFilter({...leadPoolFilter, source: v})}>
                      <SelectTrigger className="w-32 h-8 text-xs" data-testid="filter-lead-source"><SelectValue placeholder="Source" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Sources</SelectItem>
                        <SelectItem value="website">Website</SelectItem>
                        <SelectItem value="affiliate">Affiliate</SelectItem>
                        <SelectItem value="yul_chat">Yul Chat</SelectItem>
                        <SelectItem value="walk_in">Walk-in</SelectItem>
                        <SelectItem value="referral">Referral</SelectItem>
                      </SelectContent>
                    </Select>
                    {(leadPoolFilter.status || leadPoolFilter.priority || leadPoolFilter.source) && (
                      <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => setLeadPoolFilter({ status: "", source: "", priority: "" })} data-testid="button-clear-lead-filters">Clear</Button>
                    )}
                  </div>

                  {leadPoolLoading ? (
                    <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                  ) : !leadPoolData || leadPoolData.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
                      <p className="font-medium">No leads yet</p>
                      <p className="text-sm">Leads from the website form, affiliates, and Yul chat will appear here.</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[520px]">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Destination</TableHead>
                            <TableHead>Source</TableHead>
                            <TableHead>Priority</TableHead>
                            <TableHead>Score</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(leadPoolData || [])
                            .filter((l: any) => (!leadPoolFilter.status || l.status === leadPoolFilter.status) && (!leadPoolFilter.priority || l.priority === leadPoolFilter.priority) && (!leadPoolFilter.source || l.source === leadPoolFilter.source))
                            .map((lead: any) => (
                            <TableRow key={lead.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedPoolLead(lead)} data-testid={`row-lead-${lead.id}`}>
                              <TableCell className="font-medium">{lead.name}</TableCell>
                              <TableCell>
                                <div className="text-xs space-y-0.5">
                                  {lead.email && <div className="flex items-center gap-1"><Mail className="w-3 h-3" />{lead.email}</div>}
                                  {lead.phone && <div className="flex items-center gap-1"><Phone className="w-3 h-3" />{lead.phone}</div>}
                                </div>
                              </TableCell>
                              <TableCell className="text-sm">{lead.destination || "—"}</TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-xs capitalize">{lead.source?.replace("_", " ")}</Badge>
                              </TableCell>
                              <TableCell>
                                <Badge className={`text-xs ${lead.priority === "vip" ? "bg-yellow-500 text-white" : lead.priority === "high" ? "bg-pink-500 text-white" : lead.priority === "normal" ? "bg-blue-500 text-white" : "bg-muted text-muted-foreground"}`}>
                                  {lead.priority?.toUpperCase()}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(lead.score || 0, 100)}%` }} />
                                  </div>
                                  <span className="text-xs text-muted-foreground">{lead.score}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant={lead.status === "booked" ? "default" : lead.status === "new" ? "secondary" : "outline"} className="text-xs capitalize">
                                  {lead.status}
                                </Badge>
                              </TableCell>
                              <TableCell onClick={(e) => e.stopPropagation()}>
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteLeadMutation.mutate(lead.id)} data-testid={`button-delete-lead-${lead.id}`}>
                                  <Trash2 className="w-3 h-3 text-destructive" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ════════════ DEAL PUBLISHER TAB ════════════ */}
          <TabsContent value="deal-publisher">
            <div className="space-y-4">
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Total Deals", value: (dealsPublisher || []).length, icon: <Tag className="w-4 h-4" />, color: "text-purple-600" },
                  { label: "Active", value: (dealsPublisher || []).filter((d: any) => d.status === "active").length, icon: <Megaphone className="w-4 h-4" />, color: "text-green-600" },
                  { label: "Boutique", value: (dealsPublisher || []).filter((d: any) => d.dealType === "boutique").length, icon: <Building2 className="w-4 h-4" />, color: "text-blue-600" },
                  { label: "Total Clicks", value: (dealsPublisher || []).reduce((s: number, d: any) => s + (d.clickCount || 0), 0), icon: <ArrowUpRight className="w-4 h-4" />, color: "text-pink-600" },
                ].map((s) => (
                  <Card key={s.label}>
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className={`${s.color} bg-muted rounded-lg p-2`}>{s.icon}</div>
                      <div>
                        <p className="text-2xl font-bold">{s.value}</p>
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <CardTitle className="flex items-center gap-2"><Megaphone className="w-5 h-5 text-primary" /> Deal Publisher</CardTitle>
                      <CardDescription>Publish boutique, casino, and chain hotel deals to your public deals page</CardDescription>
                    </div>
                    <Dialog open={dealDialogOpen} onOpenChange={(open) => { setDealDialogOpen(open); if (!open) { setEditingDeal(null); setDealForm({ title: "", dealType: "boutique", vendorName: "", destination: "", originalPrice: "", discountedPrice: "", discountPercent: "", description: "", featuredImage: "", affiliateLink: "", status: "draft", validFrom: "", validTo: "" }); } }}>
                      <DialogTrigger asChild>
                        <Button data-testid="button-add-deal"><Plus className="w-4 h-4 mr-2" /> New Deal</Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                        <DialogHeader><DialogTitle>{editingDeal ? "Edit Deal" : "Publish New Deal"}</DialogTitle></DialogHeader>
                        <div className="space-y-3">
                          <div><label className="text-xs font-medium">Deal Title *</label><Input value={dealForm.title} onChange={(e) => setDealForm({...dealForm, title: e.target.value})} placeholder="Aruba All-Inclusive Weekend" data-testid="input-deal-title" /></div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-medium">Deal Type</label>
                              <Select value={dealForm.dealType} onValueChange={(v) => setDealForm({...dealForm, dealType: v})}>
                                <SelectTrigger data-testid="select-deal-type"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="boutique">Boutique Hotel</SelectItem>
                                  <SelectItem value="casino">Casino Hotel</SelectItem>
                                  <SelectItem value="chain">Chain Hotel</SelectItem>
                                  <SelectItem value="airline">Airline</SelectItem>
                                  <SelectItem value="package">Package</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="text-xs font-medium">Status</label>
                              <Select value={dealForm.status} onValueChange={(v) => setDealForm({...dealForm, status: v})}>
                                <SelectTrigger data-testid="select-deal-status"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="draft">Draft</SelectItem>
                                  <SelectItem value="active">Active (Published)</SelectItem>
                                  <SelectItem value="paused">Paused</SelectItem>
                                  <SelectItem value="expired">Expired</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div><label className="text-xs font-medium">Vendor Name</label><Input value={dealForm.vendorName} onChange={(e) => setDealForm({...dealForm, vendorName: e.target.value})} placeholder="Grand Aruba Resort" data-testid="input-deal-vendor" /></div>
                            <div><label className="text-xs font-medium">Destination *</label><Input value={dealForm.destination} onChange={(e) => setDealForm({...dealForm, destination: e.target.value})} placeholder="Aruba" data-testid="input-deal-destination" /></div>
                            <div><label className="text-xs font-medium">Original Price ($)</label><Input type="number" value={dealForm.originalPrice} onChange={(e) => setDealForm({...dealForm, originalPrice: e.target.value})} placeholder="1200" data-testid="input-deal-original" /></div>
                            <div><label className="text-xs font-medium">Deal Price ($)</label><Input type="number" value={dealForm.discountedPrice} onChange={(e) => setDealForm({...dealForm, discountedPrice: e.target.value})} placeholder="899" data-testid="input-deal-discounted" /></div>
                          </div>
                          <div><label className="text-xs font-medium">Description</label><Textarea value={dealForm.description} onChange={(e) => setDealForm({...dealForm, description: e.target.value})} placeholder="What's included, highlights..." className="resize-none" rows={3} data-testid="input-deal-description" /></div>
                          <div className="grid grid-cols-2 gap-3">
                            <div><label className="text-xs font-medium">Valid From</label><Input type="date" value={dealForm.validFrom} onChange={(e) => setDealForm({...dealForm, validFrom: e.target.value})} data-testid="input-deal-from" /></div>
                            <div><label className="text-xs font-medium">Valid To</label><Input type="date" value={dealForm.validTo} onChange={(e) => setDealForm({...dealForm, validTo: e.target.value})} data-testid="input-deal-to" /></div>
                          </div>
                          <div><label className="text-xs font-medium">Affiliate Link</label><Input value={dealForm.affiliateLink} onChange={(e) => setDealForm({...dealForm, affiliateLink: e.target.value})} placeholder="https://..." data-testid="input-deal-link" /></div>
                          <div><label className="text-xs font-medium">Featured Image URL</label><Input value={dealForm.featuredImage} onChange={(e) => setDealForm({...dealForm, featuredImage: e.target.value})} placeholder="https://..." data-testid="input-deal-image" /></div>
                          <Button className="w-full" disabled={createDealMutation.isPending || updateDealMutation.isPending} onClick={() => {
                            const payload = { ...dealForm, originalPrice: dealForm.originalPrice ? parseInt(dealForm.originalPrice) : undefined, discountedPrice: dealForm.discountedPrice ? parseInt(dealForm.discountedPrice) : undefined, discountPercent: dealForm.originalPrice && dealForm.discountedPrice ? Math.round((1 - parseInt(dealForm.discountedPrice) / parseInt(dealForm.originalPrice)) * 100) : 0 };
                            if (editingDeal) updateDealMutation.mutate({ id: editingDeal.id, data: payload }); else createDealMutation.mutate(payload);
                          }} data-testid="button-save-deal">
                            {(createDealMutation.isPending || updateDealMutation.isPending) ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Tag className="w-4 h-4 mr-2" />}
                            {editingDeal ? "Update Deal" : "Publish Deal"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {dealsPublisherLoading ? (
                    <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                  ) : !dealsPublisher || dealsPublisher.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Megaphone className="w-10 h-10 mx-auto mb-3 opacity-30" />
                      <p className="font-medium">No deals published yet</p>
                      <p className="text-sm">Create your first deal to start driving bookings.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {(dealsPublisher || []).map((deal: any) => (
                        <Card key={deal.id} className="overflow-hidden group" data-testid={`card-deal-${deal.id}`}>
                          {deal.featuredImage && (
                            <div className="h-32 overflow-hidden">
                              <img src={deal.featuredImage} alt={deal.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            </div>
                          )}
                          <CardContent className="p-4 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-semibold text-sm leading-tight">{deal.title}</h4>
                                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{deal.destination}</p>
                              </div>
                              <Badge className={`text-xs shrink-0 ${deal.status === "active" ? "bg-green-500 text-white" : deal.status === "draft" ? "bg-muted text-muted-foreground" : "bg-orange-500 text-white"}`}>
                                {deal.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs capitalize">{deal.dealType}</Badge>
                              {deal.discountPercent > 0 && <Badge className="bg-red-500 text-white text-xs">{deal.discountPercent}% OFF</Badge>}
                            </div>
                            {(deal.originalPrice || deal.discountedPrice) && (
                              <div className="flex items-center gap-2">
                                {deal.originalPrice && <span className="text-xs line-through text-muted-foreground">${deal.originalPrice.toLocaleString()}</span>}
                                {deal.discountedPrice && <span className="text-sm font-bold text-primary">${deal.discountedPrice.toLocaleString()}</span>}
                              </div>
                            )}
                            <div className="flex gap-1 pt-1">
                              <Button variant="outline" size="sm" className="flex-1 h-7 text-xs" onClick={() => { setEditingDeal(deal); setDealForm({ title: deal.title || "", dealType: deal.dealType || "boutique", vendorName: deal.vendorName || "", destination: deal.destination || "", originalPrice: deal.originalPrice?.toString() || "", discountedPrice: deal.discountedPrice?.toString() || "", discountPercent: deal.discountPercent?.toString() || "", description: deal.description || "", featuredImage: deal.featuredImage || "", affiliateLink: deal.affiliateLink || "", status: deal.status || "draft", validFrom: "", validTo: "" }); setDealDialogOpen(true); }} data-testid={`button-edit-deal-${deal.id}`}>
                                <Edit className="w-3 h-3 mr-1" /> Edit
                              </Button>
                              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => updateDealMutation.mutate({ id: deal.id, data: { status: deal.status === "active" ? "draft" : "active" } })} data-testid={`button-toggle-deal-${deal.id}`}>
                                {deal.status === "active" ? <X className="w-3 h-3" /> : <Check className="w-3 h-3" />}
                              </Button>
                              <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive" onClick={() => deleteDealMutation.mutate(deal.id)} data-testid={`button-delete-deal-${deal.id}`}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ════════════ ERP / VENDORS TAB ════════════ */}
          <TabsContent value="erp">
            <div className="space-y-4">
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Total Vendors", value: (vendors || []).length, icon: <Building2 className="w-4 h-4" />, color: "text-blue-600" },
                  { label: "Active Contracts", value: (vendors || []).filter((v: any) => v.status === "active").length, icon: <Check className="w-4 h-4" />, color: "text-green-600" },
                  { label: "Avg Commission", value: `${Math.round((vendors || []).reduce((s: number, v: any) => s + (v.commissionRate || 0), 0) / Math.max((vendors || []).length, 1))}%`, icon: <PercentIcon className="w-4 h-4" />, color: "text-purple-600" },
                  { label: "Total Value", value: `$${((vendors || []).reduce((s: number, v: any) => s + (v.contractValue || 0), 0)).toLocaleString()}`, icon: <BadgeDollarSign className="w-4 h-4" />, color: "text-pink-600" },
                ].map((s) => (
                  <Card key={s.label}>
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className={`${s.color} bg-muted rounded-lg p-2`}>{s.icon}</div>
                      <div>
                        <p className="text-2xl font-bold">{s.value}</p>
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <CardTitle className="flex items-center gap-2"><Building2 className="w-5 h-5 text-primary" /> Vendor Contracts (ERP)</CardTitle>
                      <CardDescription>Manage hotel, airline, and tour operator contracts + commissions</CardDescription>
                    </div>
                    <Dialog open={vendorDialogOpen} onOpenChange={(open) => { setVendorDialogOpen(open); if (!open) { setEditingVendor(null); setVendorForm({ vendorName: "", vendorType: "boutique_hotel", contactName: "", contactEmail: "", contactPhone: "", website: "", destination: "", contractValue: "", commissionRate: "10", status: "pending", notes: "" }); } }}>
                      <DialogTrigger asChild>
                        <Button data-testid="button-add-vendor"><Plus className="w-4 h-4 mr-2" /> Add Vendor</Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                        <DialogHeader><DialogTitle>{editingVendor ? "Edit Vendor" : "Add Vendor Contract"}</DialogTitle></DialogHeader>
                        <div className="space-y-3">
                          <div><label className="text-xs font-medium">Vendor Name *</label><Input value={vendorForm.vendorName} onChange={(e) => setVendorForm({...vendorForm, vendorName: e.target.value})} placeholder="Grand Aruba Beach Resort" data-testid="input-vendor-name" /></div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-medium">Vendor Type</label>
                              <Select value={vendorForm.vendorType} onValueChange={(v) => setVendorForm({...vendorForm, vendorType: v})}>
                                <SelectTrigger data-testid="select-vendor-type"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="boutique_hotel">Boutique Hotel</SelectItem>
                                  <SelectItem value="casino_hotel">Casino Hotel</SelectItem>
                                  <SelectItem value="chain_hotel">Chain Hotel</SelectItem>
                                  <SelectItem value="airline">Airline</SelectItem>
                                  <SelectItem value="tour_operator">Tour Operator</SelectItem>
                                  <SelectItem value="restaurant">Restaurant</SelectItem>
                                  <SelectItem value="transport">Transport</SelectItem>
                                  <SelectItem value="activity">Activity</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="text-xs font-medium">Status</label>
                              <Select value={vendorForm.status} onValueChange={(v) => setVendorForm({...vendorForm, status: v})}>
                                <SelectTrigger data-testid="select-vendor-status"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="active">Active</SelectItem>
                                  <SelectItem value="expired">Expired</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div><label className="text-xs font-medium">Destination</label><Input value={vendorForm.destination} onChange={(e) => setVendorForm({...vendorForm, destination: e.target.value})} placeholder="Aruba" data-testid="input-vendor-destination" /></div>
                          <div className="grid grid-cols-2 gap-3">
                            <div><label className="text-xs font-medium">Contact Name</label><Input value={vendorForm.contactName} onChange={(e) => setVendorForm({...vendorForm, contactName: e.target.value})} placeholder="Maria Lopez" data-testid="input-vendor-contact-name" /></div>
                            <div><label className="text-xs font-medium">Contact Email</label><Input value={vendorForm.contactEmail} onChange={(e) => setVendorForm({...vendorForm, contactEmail: e.target.value})} placeholder="maria@resort.com" data-testid="input-vendor-contact-email" /></div>
                            <div><label className="text-xs font-medium">Contact Phone</label><Input value={vendorForm.contactPhone} onChange={(e) => setVendorForm({...vendorForm, contactPhone: e.target.value})} placeholder="+1 555 0200" data-testid="input-vendor-contact-phone" /></div>
                            <div><label className="text-xs font-medium">Website</label><Input value={vendorForm.website} onChange={(e) => setVendorForm({...vendorForm, website: e.target.value})} placeholder="https://..." data-testid="input-vendor-website" /></div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div><label className="text-xs font-medium">Contract Value ($)</label><Input type="number" value={vendorForm.contractValue} onChange={(e) => setVendorForm({...vendorForm, contractValue: e.target.value})} placeholder="50000" data-testid="input-vendor-contract-value" /></div>
                            <div><label className="text-xs font-medium">Commission Rate (%)</label><Input type="number" value={vendorForm.commissionRate} onChange={(e) => setVendorForm({...vendorForm, commissionRate: e.target.value})} placeholder="12" data-testid="input-vendor-commission" /></div>
                          </div>
                          <div><label className="text-xs font-medium">Notes</label><Textarea value={vendorForm.notes} onChange={(e) => setVendorForm({...vendorForm, notes: e.target.value})} placeholder="Contract terms, special conditions..." className="resize-none" rows={3} data-testid="input-vendor-notes" /></div>
                          <Button className="w-full" disabled={createVendorMutation.isPending || updateVendorMutation.isPending} onClick={() => {
                            const payload = { ...vendorForm, contractValue: vendorForm.contractValue ? parseInt(vendorForm.contractValue) : undefined, commissionRate: vendorForm.commissionRate ? parseInt(vendorForm.commissionRate) : 10 };
                            if (editingVendor) updateVendorMutation.mutate({ id: editingVendor.id, data: payload }); else createVendorMutation.mutate(payload);
                          }} data-testid="button-save-vendor">
                            {(createVendorMutation.isPending || updateVendorMutation.isPending) ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Building2 className="w-4 h-4 mr-2" />}
                            {editingVendor ? "Update Vendor" : "Add Vendor"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {vendorsLoading ? (
                    <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                  ) : !vendors || vendors.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                      <p className="font-medium">No vendor contracts yet</p>
                      <p className="text-sm">Add your hotel, airline, and tour operator partners to track commissions and deals.</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[520px]">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Vendor</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Destination</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Value</TableHead>
                            <TableHead>Commission</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(vendors || []).map((v: any) => (
                            <TableRow key={v.id} data-testid={`row-vendor-${v.id}`}>
                              <TableCell>
                                <div>
                                  <p className="font-medium text-sm">{v.vendorName}</p>
                                  {v.website && <a href={v.website} target="_blank" rel="noopener noreferrer" className="text-xs text-primary flex items-center gap-0.5 hover:underline"><ExternalLink className="w-3 h-3" />Website</a>}
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-xs capitalize">{v.vendorType?.replace(/_/g, " ")}</Badge>
                              </TableCell>
                              <TableCell className="text-sm">{v.destination || "—"}</TableCell>
                              <TableCell>
                                <div className="text-xs space-y-0.5">
                                  {v.contactName && <div>{v.contactName}</div>}
                                  {v.contactEmail && <div className="text-muted-foreground">{v.contactEmail}</div>}
                                </div>
                              </TableCell>
                              <TableCell className="text-sm">{v.contractValue ? `$${v.contractValue.toLocaleString()}` : "—"}</TableCell>
                              <TableCell>
                                <Badge className="bg-green-100 text-green-800 text-xs">{v.commissionRate || 0}%</Badge>
                              </TableCell>
                              <TableCell>
                                <Badge className={`text-xs ${v.status === "active" ? "bg-green-500 text-white" : v.status === "pending" ? "bg-yellow-500 text-white" : "bg-muted text-muted-foreground"}`}>
                                  {v.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-1">
                                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditingVendor(v); setVendorForm({ vendorName: v.vendorName || "", vendorType: v.vendorType || "boutique_hotel", contactName: v.contactName || "", contactEmail: v.contactEmail || "", contactPhone: v.contactPhone || "", website: v.website || "", destination: v.destination || "", contractValue: v.contractValue?.toString() || "", commissionRate: v.commissionRate?.toString() || "10", status: v.status || "pending", notes: v.notes || "" }); setVendorDialogOpen(true); }} data-testid={`button-edit-vendor-${v.id}`}>
                                    <Edit className="w-3 h-3" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteVendorMutation.mutate(v.id)} data-testid={`button-delete-vendor-${v.id}`}>
                                    <Trash2 className="w-3 h-3 text-destructive" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ─── CRYSTAL'S BIG CAT AGENT TIER SYSTEM ─────────────────────── */}
          <TabsContent value="agents">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

              {/* LEFT: Create form + agent list */}
              <div className="lg:col-span-1 space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-primary" /> New Agent
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">First Name</Label>
                        <Input value={agentForm.firstName} onChange={e => setAgentForm({...agentForm, firstName: e.target.value})} placeholder="Nia" data-testid="input-agent-firstname" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Last Name</Label>
                        <Input value={agentForm.lastName} onChange={e => setAgentForm({...agentForm, lastName: e.target.value})} placeholder="Carter" data-testid="input-agent-lastname" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Area Code (3 digits)</Label>
                      <Input value={agentForm.areaCode} onChange={e => setAgentForm({...agentForm, areaCode: e.target.value.replace(/\D/g,"").slice(0,3)})} placeholder="305" maxLength={3} data-testid="input-agent-areacode" />
                    </div>
                    {generatedUsername && (
                      <div className="text-sm font-mono bg-muted rounded-lg px-3 py-2 text-center">
                        <span className="text-muted-foreground text-xs">Username: </span>
                        <strong className="text-primary">{generatedUsername}</strong>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Password</Label>
                        <Input type="password" value={agentForm.password} onChange={e => setAgentForm({...agentForm, password: e.target.value})} data-testid="input-agent-password" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Confirm</Label>
                        <Input type="password" value={agentForm.confirmPassword} onChange={e => setAgentForm({...agentForm, confirmPassword: e.target.value})} data-testid="input-agent-confirm" />
                      </div>
                    </div>
                    {agentForm.password && agentForm.confirmPassword && agentForm.password !== agentForm.confirmPassword && (
                      <p className="text-xs text-destructive">Passwords don't match</p>
                    )}
                    <Button onClick={() => {
                      if (!generatedUsername || !agentForm.password || agentForm.password !== agentForm.confirmPassword) return;
                      createAgentMutation.mutate({ username: generatedUsername, password: agentForm.password });
                    }} disabled={!generatedUsername || !agentForm.password || agentForm.password !== agentForm.confirmPassword || createAgentMutation.isPending} className="w-full" data-testid="button-create-agent">
                      {createAgentMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
                      Create Agent
                    </Button>
                  </CardContent>
                </Card>

                {agentsLoading ? (
                  <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                ) : adminAgents && adminAgents.length > 0 ? (
                  <div className="space-y-2">
                    {adminAgents.map((agent: any) => {
                      const tier = agent.profile?.tier || 1;
                      const isSelected = selectedAgent?.id === agent.id;
                      return (
                        <div key={agent.id} onClick={() => { setSelectedAgent(agent); setAgentDetailTab("missions"); setTierEvalResult(null); }}
                          className={`p-3 rounded-xl border cursor-pointer transition-all ${isSelected ? "border-primary bg-primary/5 shadow-sm" : "border-border hover:border-primary/40 hover:bg-muted/30"}`}
                          data-testid={`agent-card-${agent.id}`}>
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl border-2 ${getTierBorder(tier)} ${getTierBg(tier)}`}>
                              {getTierEmoji(tier)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-sm">{agent.username}</div>
                              <div className={`text-xs font-medium ${getTierColor(tier)}`}>Tier {tier} · {getTierName(tier)}</div>
                            </div>
                            <div className="text-right space-y-0.5">
                              {getAgentStatusBadge(agent.profile?.agentStatus || "active")}
                              {agent.stats && <div className="text-[10px] text-muted-foreground">{agent.stats.activeMissions} active</div>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground border rounded-xl border-dashed">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No agents yet. Create the first one above!</p>
                  </div>
                )}
              </div>

              {/* RIGHT: Agent detail */}
              <div className="lg:col-span-2">
                {selectedAgent ? (() => {
                  const tier = selectedAgent.profile?.tier || 1;
                  const stats = selectedAgent.stats;
                  const cap = TIER_HARD_CAPS[tier] || 5;
                  const rule = TIER_PROMOTION_RULES.find(r => r.fromTier === tier);
                  return (
                    <div className="space-y-4">
                      {/* Tier hero banner */}
                      <div className={`rounded-2xl p-5 bg-gradient-to-r text-white ${getTierGradient(tier)}`}>
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-3xl shrink-0">
                            {getTierEmoji(tier)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h2 className="text-xl font-bold">{selectedAgent.username}</h2>
                            <div className="text-white/80 text-sm">{getTierName(tier)} · Tier {tier} of 6</div>
                            <div className="grid grid-cols-4 gap-2 mt-3">
                              {[
                                { label: "Missions", value: stats?.totalMissions ?? 0 },
                                { label: "Active", value: stats?.activeMissions ?? 0 },
                                { label: "Success 30d", value: `${((stats?.successRate30d ?? 0)*100).toFixed(0)}%` },
                                { label: "Avg Rating", value: (stats?.avgRating30d ?? 0).toFixed(1) },
                              ].map(({ label, value }) => (
                                <div key={label} className="text-center">
                                  <div className="text-lg font-bold">{value}</div>
                                  <div className="text-white/60 text-[10px]">{label}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 shrink-0">
                            <Button size="sm" variant="ghost" className="text-white border border-white/30 hover:bg-white/20 text-xs h-7"
                              onClick={() => evaluateTierMutation.mutate(selectedAgent.id)} disabled={evaluateTierMutation.isPending}
                              data-testid="button-evaluate-tier">
                              {evaluateTierMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <Trophy className="w-3.5 h-3.5 mr-1" />}
                              Evaluate
                            </Button>
                            <Button size="sm" variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10 text-xs h-7"
                              onClick={() => deleteAgentMutation.mutate(selectedAgent.id)} disabled={deleteAgentMutation.isPending}
                              data-testid="button-delete-selected-agent">
                              <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove
                            </Button>
                          </div>
                        </div>
                        <div className="mt-3">
                          <Progress value={Math.min(100, ((stats?.activeMissions ?? 0) / cap) * 100)} className="h-1.5 bg-white/20 [&>div]:bg-white" />
                          <div className="flex justify-between text-white/60 text-[10px] mt-0.5">
                            <span>{stats?.activeMissions ?? 0} active missions</span><span>{cap} hard cap</span>
                          </div>
                        </div>
                        {tierEvalResult && tierEvalResult.agentId === selectedAgent.id && (
                          <div className={`mt-3 rounded-lg px-3 py-2 text-sm ${tierEvalResult.promoted ? "bg-white/20" : "bg-black/20"}`}>
                            {tierEvalResult.promoted
                              ? `🎉 Promoted to Tier ${tierEvalResult.toTier} — ${tierEvalResult.toTierName}!`
                              : `Not yet ready for Tier ${tier + 1}. Keep earning missions!`}
                          </div>
                        )}
                      </div>

                      {/* Promotion progress */}
                      {rule && tier < 6 && (
                        <Card>
                          <CardContent className="pt-4 pb-3">
                            <div className="text-xs font-medium text-muted-foreground mb-3 flex items-center gap-1">
                              <TrendingUp className="w-3.5 h-3.5" /> Path to {getTierName(tier + 1)}
                            </div>
                            <div className="space-y-2">
                              {[
                                { label: `Missions: ${stats?.totalMissions ?? 0} / ${rule.minMissions}`, pct: Math.min(100, ((stats?.totalMissions ?? 0) / rule.minMissions) * 100), met: (stats?.totalMissions ?? 0) >= rule.minMissions },
                                { label: `Success Rate: ${((stats?.successRate30d ?? 0)*100).toFixed(0)}% / ${(rule.minSuccess*100).toFixed(0)}% (30d)`, pct: Math.min(100, ((stats?.successRate30d ?? 0) / rule.minSuccess) * 100), met: (stats?.successRate30d ?? 0) >= rule.minSuccess },
                                { label: `Avg Rating: ${(stats?.avgRating30d ?? 0).toFixed(1)} / ${rule.minRating} (30d)`, pct: Math.min(100, ((stats?.avgRating30d ?? 0) / rule.minRating) * 100), met: (stats?.avgRating30d ?? 0) >= rule.minRating },
                              ].map(({ label, pct, met }) => (
                                <div key={label}>
                                  <div className="flex justify-between text-xs text-muted-foreground mb-0.5">
                                    <span>{label}</span>
                                    {met && <span className="text-green-600 font-semibold">✓</span>}
                                  </div>
                                  <Progress value={pct} className={`h-1.5 ${met ? "[&>div]:bg-green-500" : "[&>div]:bg-primary"}`} />
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Sub-tabs */}
                      <div className="flex gap-1 border-b pb-1">
                        {(["missions","history","logs"] as const).map(t => (
                          <Button key={t} size="sm" variant={agentDetailTab === t ? "default" : "ghost"} className="h-7 text-xs capitalize"
                            onClick={() => setAgentDetailTab(t)} data-testid={`tab-agent-${t}`}>
                            {t === "missions" ? `Missions ${agentMissionsData ? `(${agentMissionsData.length})` : ""}` : t === "history" ? "Tier History" : "Action Logs"}
                          </Button>
                        ))}
                      </div>

                      {/* MISSIONS TAB */}
                      {agentDetailTab === "missions" && (
                        <div className="space-y-3">
                          <div className="flex justify-end">
                            <Button size="sm" onClick={() => setMissionDialogOpen(true)} data-testid="button-assign-mission">
                              <Plus className="w-4 h-4 mr-1" /> Assign Mission
                            </Button>
                          </div>

                          <Dialog open={missionDialogOpen} onOpenChange={setMissionDialogOpen}>
                            <DialogContent>
                              <DialogHeader><DialogTitle>Assign Mission to {selectedAgent.username}</DialogTitle></DialogHeader>
                              <div className="space-y-4">
                                <div className="space-y-1">
                                  <Label>Client Name</Label>
                                  <Input value={missionForm.clientName} onChange={e => setMissionForm({...missionForm, clientName: e.target.value})} placeholder="Monique Frazier" data-testid="input-mission-client" />
                                </div>
                                <div className="space-y-1">
                                  <Label>Mission Title *</Label>
                                  <Input value={missionForm.title} onChange={e => setMissionForm({...missionForm, title: e.target.value})} placeholder="Hawaii Island Hopper Planning" data-testid="input-mission-title" />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <Label>Complexity</Label>
                                    <Select value={missionForm.complexity} onValueChange={v => setMissionForm({...missionForm, complexity: v})}>
                                      <SelectTrigger><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="simple">Simple</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="complex">Complex</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="space-y-1">
                                    <Label>Client Class</Label>
                                    <Select value={missionForm.clientClass} onValueChange={v => setMissionForm({...missionForm, clientClass: v})}>
                                      <SelectTrigger><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="budget">Budget</SelectItem>
                                        <SelectItem value="standard">Standard</SelectItem>
                                        <SelectItem value="premium">Premium</SelectItem>
                                        <SelectItem value="vip">VIP</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <Label>Notes</Label>
                                  <Textarea value={missionForm.notes} onChange={e => setMissionForm({...missionForm, notes: e.target.value})} className="resize-none" rows={2} />
                                </div>
                                <Button onClick={() => {
                                  if (!missionForm.title || !selectedAgent) return;
                                  createMissionMutation.mutate({ agentId: selectedAgent.id, ...missionForm });
                                }} disabled={!missionForm.title || createMissionMutation.isPending} className="w-full" data-testid="button-save-mission">
                                  {createMissionMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                                  Assign Mission
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>

                          {agentMissionsLoading ? (
                            <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                          ) : agentMissionsData && agentMissionsData.length > 0 ? (
                            <div className="space-y-2">
                              {agentMissionsData.map((mission: any) => (
                                <div key={mission.id} className="rounded-xl border bg-card p-3" data-testid={`mission-card-${mission.id}`}>
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-semibold text-sm">{mission.title}</span>
                                        {getMissionStatusBadge(mission.status)}
                                        {getMissionComplexityBadge(mission.complexity)}
                                        {getMissionClassBadge(mission.clientClass)}
                                      </div>
                                      {mission.clientName && (
                                        <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                                          <Users className="w-3 h-3" />{mission.clientName}
                                        </div>
                                      )}
                                      {mission.notes && <p className="text-xs text-muted-foreground mt-1 italic truncate">{mission.notes}</p>}
                                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                                        {mission.rating && <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />{mission.rating}/5</span>}
                                        {mission.isEscalated && <span className="text-orange-500 flex items-center gap-0.5"><AlertCircle className="w-3 h-3" />Escalated{mission.escalationResolved ? " ✓" : ""}</span>}
                                        <span>{new Date(mission.createdAt).toLocaleDateString()}</span>
                                      </div>
                                    </div>
                                    <div className="flex gap-1 shrink-0">
                                      {mission.status === "active" && (
                                        <Button size="sm" variant="outline" className="h-7 text-xs"
                                          onClick={() => { setSelectedMission(mission); setCompleteMissionOpen(true); setCompletionForm({ outcome:"success", rating:"5", onTimeDelivery:true, revisionsRequested:"0", isEscalated:false }); }}
                                          data-testid={`button-complete-mission-${mission.id}`}>Complete</Button>
                                      )}
                                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                                        onClick={() => deleteMissionMutation.mutate(mission.id)} data-testid={`button-delete-mission-${mission.id}`}>
                                        <X className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-10 text-muted-foreground border rounded-xl border-dashed">
                              <Target className="w-8 h-8 mx-auto mb-2 opacity-30" />
                              <p className="text-sm">No missions yet</p>
                              <p className="text-xs">Assign the first mission above!</p>
                            </div>
                          )}

                          <Dialog open={completeMissionOpen} onOpenChange={setCompleteMissionOpen}>
                            <DialogContent>
                              <DialogHeader><DialogTitle>Complete Mission</DialogTitle></DialogHeader>
                              {selectedMission && (
                                <div className="space-y-4">
                                  <div className="p-3 bg-muted/50 rounded-lg text-sm">
                                    <span className="font-medium">{selectedMission.title}</span>
                                    {selectedMission.clientName && <span className="text-muted-foreground"> · {selectedMission.clientName}</span>}
                                  </div>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                      <Label>Outcome</Label>
                                      <Select value={completionForm.outcome} onValueChange={v => setCompletionForm({...completionForm, outcome: v})}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="success">Success ✓</SelectItem>
                                          <SelectItem value="partial">Partial</SelectItem>
                                          <SelectItem value="fail">Failed</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="space-y-1">
                                      <Label>Client Rating</Label>
                                      <Select value={completionForm.rating} onValueChange={v => setCompletionForm({...completionForm, rating: v})}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                          {[5,4,3,2,1].map(r => <SelectItem key={r} value={String(r)}>{r} ⭐</SelectItem>)}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                      <Label>On Time?</Label>
                                      <Select value={completionForm.onTimeDelivery ? "yes" : "no"} onValueChange={v => setCompletionForm({...completionForm, onTimeDelivery: v === "yes"})}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="yes">Yes ✓</SelectItem>
                                          <SelectItem value="no">No</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="space-y-1">
                                      <Label>Revisions</Label>
                                      <Input type="number" min="0" value={completionForm.revisionsRequested} onChange={e => setCompletionForm({...completionForm, revisionsRequested: e.target.value})} />
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 p-3 rounded-lg border">
                                    <input type="checkbox" id="esc-check" checked={completionForm.isEscalated} onChange={e => setCompletionForm({...completionForm, isEscalated: e.target.checked})} />
                                    <Label htmlFor="esc-check" className="cursor-pointer text-sm">Escalation required?</Label>
                                  </div>
                                  <Button onClick={() => {
                                    if (!selectedMission) return;
                                    completeMissionMutation.mutate({ id: selectedMission.id, outcome: completionForm.outcome, rating: parseInt(completionForm.rating), onTimeDelivery: completionForm.onTimeDelivery, revisionsRequested: parseInt(completionForm.revisionsRequested), isEscalated: completionForm.isEscalated, status: "completed", completedAt: new Date().toISOString() });
                                  }} disabled={completeMissionMutation.isPending} className="w-full" data-testid="button-confirm-complete">
                                    {completeMissionMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                                    Mark Complete
                                  </Button>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                        </div>
                      )}

                      {/* TIER HISTORY TAB */}
                      {agentDetailTab === "history" && (
                        <div className="space-y-2">
                          {agentTierHistoryData && agentTierHistoryData.length > 0 ? (
                            agentTierHistoryData.map((h: any) => (
                              <div key={h.id} className="rounded-xl border p-3 bg-card" data-testid={`tier-history-${h.id}`}>
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-2xl">{getTierEmoji(h.toTier)}</span>
                                    <div>
                                      <div className="font-semibold text-sm">{h.changeType === "promotion" ? "Promoted" : "Adjusted"}: {getTierName(h.fromTier)} → {getTierName(h.toTier)}</div>
                                      <div className="text-xs text-muted-foreground">{new Date(h.createdAt).toLocaleDateString()}</div>
                                    </div>
                                  </div>
                                  <Badge variant={h.changeType === "promotion" ? "default" : "secondary"} className="text-xs">{h.changeType}</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-2 italic">{h.reason}</p>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-10 text-muted-foreground border rounded-xl border-dashed">
                              <Trophy className="w-8 h-8 mx-auto mb-2 opacity-30" />
                              <p className="text-sm">No tier changes yet</p>
                              <p className="text-xs">Keep earning missions to advance through the Big Cat tiers!</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* ACTION LOGS TAB */}
                      {agentDetailTab === "logs" && (
                        <div className="space-y-2">
                          {agentActionLogsData && agentActionLogsData.length > 0 ? (
                            agentActionLogsData.map((log: any) => (
                              <div key={log.id} className="rounded-xl border p-3 bg-card" data-testid={`action-log-${log.id}`}>
                                <div className="flex items-start gap-2">
                                  <Badge variant="outline" className="text-[10px] font-mono shrink-0 mt-0.5">{log.actionType}</Badge>
                                  <div className="flex-1">
                                    <p className="text-sm">{log.details}</p>
                                    <span className="text-xs text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-10 text-muted-foreground border rounded-xl border-dashed">
                              <ListChecks className="w-8 h-8 mx-auto mb-2 opacity-30" />
                              <p className="text-sm">No logs yet</p>
                              <p className="text-xs">Every tier decision is logged here with full transparency.</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })() : (
                  <div className="flex items-center justify-center h-[500px] text-muted-foreground border rounded-2xl border-dashed">
                    <div className="text-center">
                      <div className="text-6xl mb-3">🐆</div>
                      <p className="font-semibold text-lg">Crystal's Big Cat Tier System</p>
                      <p className="text-sm mt-1">Select an agent to view their tier, missions and logs</p>
                      <p className="text-xs mt-2 opacity-60">Cheetah → Cougar → Leopard → Lion → Jaguar → Tiger</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

        </Tabs>
      </main>
      
      {/* Lead Detail Sheet */}
      <Sheet open={!!selectedLead} onOpenChange={(open) => !open && setSelectedLead(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedLead && (
            <>
              <SheetHeader className="mb-6">
                <SheetTitle className="flex items-center gap-2 text-lg">
                  <Building className="w-5 h-5 text-primary" />
                  {selectedLead.company || "Unknown Company"}
                </SheetTitle>
                <SheetDescription>
                  {selectedLead.city}{selectedLead.state ? `, ${selectedLead.state}` : ""} · {selectedLead.source?.replace("_", " ")}
                </SheetDescription>
              </SheetHeader>

              {/* Score badge */}
              <div className="flex items-center gap-3 mb-6 p-4 rounded-xl bg-muted/50">
                {(() => {
                  const s = selectedLead.score || 0;
                  const tier = s >= 75 ? "hot" : s >= 50 ? "warm" : "cold";
                  const colors = { hot: "text-red-600 bg-red-50", warm: "text-orange-600 bg-orange-50", cold: "text-muted-foreground bg-muted" };
                  return (
                    <>
                      <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl ${colors[tier]}`} data-testid="lead-detail-score">
                        {s}
                      </div>
                      <div>
                        <p className="font-semibold capitalize">{tier} Lead</p>
                        <p className="text-xs text-muted-foreground">UCB1 composite score</p>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Contact info */}
              <div className="space-y-3 mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Contact Info</p>
                {selectedLead.contactName && (
                  <div className="flex items-center gap-2 text-sm" data-testid="lead-detail-contact-name">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedLead.contactName}</span>
                    {selectedLead.jobTitle && <span className="text-muted-foreground">· {selectedLead.jobTitle}</span>}
                  </div>
                )}
                {selectedLead.email && (
                  <div className="flex items-center gap-2 text-sm" data-testid="lead-detail-email">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <a href={`mailto:${selectedLead.email}`} className="text-primary hover:underline">{selectedLead.email}</a>
                  </div>
                )}
                {selectedLead.phone && (
                  <div className="flex items-center gap-2 text-sm" data-testid="lead-detail-phone">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <a href={`tel:${selectedLead.phone}`} className="text-primary hover:underline">{selectedLead.phone}</a>
                  </div>
                )}
                {selectedLead.website && (
                  <div className="flex items-center gap-2 text-sm" data-testid="lead-detail-website">
                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                    <a href={selectedLead.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate">{selectedLead.website}</a>
                  </div>
                )}
                {selectedLead.linkedin && (
                  <div className="flex items-center gap-2 text-sm" data-testid="lead-detail-linkedin">
                    <Link2 className="w-4 h-4 text-muted-foreground" />
                    <a href={selectedLead.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate">{selectedLead.linkedin}</a>
                  </div>
                )}
              </div>

              {/* Score breakdown */}
              <div className="space-y-3 mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Score Breakdown</p>
                {[
                  { label: "ICP Fit", value: selectedLead.icpScore, max: 30, color: "bg-primary" },
                  { label: "Contactability", value: selectedLead.contactabilityScore, max: 25, color: "bg-blue-500" },
                  { label: "Intent", value: selectedLead.intentScore, max: 25, color: "bg-orange-500" },
                  { label: "Network Lift", value: selectedLead.networkScore, max: 10, color: "bg-purple-500" },
                  { label: "Compliance", value: selectedLead.complianceScore, max: 10, color: "bg-green-500" },
                ].map(({ label, value, max, color }) => (
                  <div key={label} data-testid={`lead-detail-score-${label.toLowerCase().replace(/\s/g, "-")}`}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-medium">{value ?? 0}/{max}</span>
                    </div>
                    <Progress value={value ? (value / max) * 100 : 0} className="h-1.5" />
                  </div>
                ))}
              </div>

              {/* Notes / description */}
              {selectedLead.description && (
                <div className="mb-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">About</p>
                  <p className="text-sm text-muted-foreground leading-relaxed" data-testid="lead-detail-description">{selectedLead.description}</p>
                </div>
              )}

              {/* Status update */}
              <div className="pt-4 border-t space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Update Status</p>
                <Select
                  value={selectedLead.status || "new"}
                  onValueChange={async (newStatus) => {
                    try {
                      await apiRequest("PATCH", `/api/admin/leadshark/leads/${selectedLead.id}`, { status: newStatus });
                      setLeadSharkLeads(prev => prev.map(l => l.id === selectedLead.id ? { ...l, status: newStatus } : l));
                      setSelectedLead((prev: any) => ({ ...prev, status: newStatus }));
                      toast({ title: "Status updated" });
                    } catch (e: any) {
                      toast({ title: "Error", description: e.message, variant: "destructive" });
                    }
                  }}
                >
                  <SelectTrigger data-testid="lead-detail-status-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="enriched">Enriched</SelectItem>
                    <SelectItem value="qualified">Qualified</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="converted">Converted</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                {selectedLead.email && (
                  <a href={`mailto:${selectedLead.email}?subject=Partnership Opportunity — Soft Girl Travels`}>
                    <Button className="w-full mt-2" data-testid="button-lead-detail-email">
                      <Mail className="w-4 h-4 mr-2" />
                      Send Outreach Email
                    </Button>
                  </a>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Lead Pool Detail Sheet */}
      <Sheet open={!!selectedPoolLead} onOpenChange={(open) => !open && setSelectedPoolLead(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedPoolLead && (
            <>
              <SheetHeader className="mb-4">
                <SheetTitle className="text-xl flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  {selectedPoolLead.name}
                </SheetTitle>
                <SheetDescription>
                  Lead from <span className="font-medium capitalize">{selectedPoolLead.source?.replace("_", " ")}</span>
                  {selectedPoolLead.sourceTag && ` · ${selectedPoolLead.sourceTag}`}
                </SheetDescription>
              </SheetHeader>

              {/* Priority + Status badges */}
              <div className="flex gap-2 mb-4">
                <Badge className={`text-sm ${selectedPoolLead.priority === "vip" ? "bg-yellow-500 text-white" : selectedPoolLead.priority === "high" ? "bg-pink-500 text-white" : "bg-blue-500 text-white"}`}>
                  {selectedPoolLead.priority?.toUpperCase()}
                </Badge>
                <Badge variant="outline" className="text-sm capitalize">{selectedPoolLead.status}</Badge>
                <Badge variant="outline" className="text-sm">Score: {selectedPoolLead.score || 0}</Badge>
              </div>

              {/* Contact info */}
              <Card className="mb-4">
                <CardContent className="p-4 space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contact Info</h4>
                  {selectedPoolLead.email && (
                    <div className="flex items-center gap-2 text-sm"><Mail className="w-4 h-4 text-muted-foreground" /><a href={`mailto:${selectedPoolLead.email}`} className="text-primary hover:underline">{selectedPoolLead.email}</a></div>
                  )}
                  {selectedPoolLead.phone && (
                    <div className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4 text-muted-foreground" /><a href={`tel:${selectedPoolLead.phone}`} className="hover:underline">{selectedPoolLead.phone}</a></div>
                  )}
                </CardContent>
              </Card>

              {/* Trip details */}
              <Card className="mb-4">
                <CardContent className="p-4 space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Trip Details</h4>
                  {selectedPoolLead.destination && <div className="flex gap-2 text-sm"><MapPin className="w-4 h-4 text-muted-foreground shrink-0" /><span>{selectedPoolLead.destination}</span></div>}
                  {selectedPoolLead.budget && <div className="flex gap-2 text-sm"><DollarSign className="w-4 h-4 text-muted-foreground shrink-0" /><span>{selectedPoolLead.budget}</span></div>}
                  {selectedPoolLead.groupSize && <div className="flex gap-2 text-sm"><Users className="w-4 h-4 text-muted-foreground shrink-0" /><span>{selectedPoolLead.groupSize}</span></div>}
                  {selectedPoolLead.travelDates && <div className="flex gap-2 text-sm"><Calendar className="w-4 h-4 text-muted-foreground shrink-0" /><span>{selectedPoolLead.travelDates}</span></div>}
                  {selectedPoolLead.message && <div className="pt-2 text-sm text-muted-foreground border-t">{selectedPoolLead.message}</div>}
                </CardContent>
              </Card>

              {/* Score bar */}
              <Card className="mb-4">
                <CardContent className="p-4">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Lead Score</h4>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-pink-400 to-primary rounded-full transition-all" style={{ width: `${Math.min(selectedPoolLead.score || 0, 100)}%` }} />
                    </div>
                    <span className="text-lg font-bold text-primary">{selectedPoolLead.score || 0}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Cold</span><span>Warm</span><span>Hot</span>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</h4>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" className="w-full" onClick={() => assignLeadMutation.mutate({ id: selectedPoolLead.id, assignedTo: "Esmeralda" })} disabled={assignLeadMutation.isPending} data-testid="button-assign-pool-lead">
                    <UserCheck className="w-4 h-4 mr-2" /> Assign to Me
                  </Button>
                  <Button className="w-full" onClick={() => conciergeLeadMutation.mutate(selectedPoolLead.id)} disabled={conciergeLeadMutation.isPending} data-testid="button-concierge-pool-lead">
                    <Star className="w-4 h-4 mr-2" /> Concierge
                  </Button>
                  <Button variant="outline" className="w-full col-span-2" onClick={() => convertLeadMutation.mutate(selectedPoolLead.id)} disabled={convertLeadMutation.isPending} data-testid="button-convert-pool-lead">
                    <ArrowUpRight className="w-4 h-4 mr-2" /> Convert to Client
                  </Button>
                </div>

                {/* Inline status update */}
                <div className="pt-2">
                  <label className="text-xs font-medium">Update Status</label>
                  <Select value={selectedPoolLead.status} onValueChange={(v) => updateLeadMutation.mutate({ id: selectedPoolLead.id, data: { status: v } })}>
                    <SelectTrigger className="mt-1" data-testid="select-pool-lead-status"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="assigned">Assigned</SelectItem>
                      <SelectItem value="concierge">Concierge</SelectItem>
                      <SelectItem value="booked">Booked</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Notes */}
                <div>
                  <label className="text-xs font-medium">Internal Notes</label>
                  <Textarea
                    key={selectedPoolLead.id}
                    defaultValue={selectedPoolLead.notes || ""}
                    placeholder="Add notes about this lead..."
                    className="mt-1 resize-none"
                    rows={3}
                    onBlur={(e) => e.target.value !== (selectedPoolLead.notes || "") && updateLeadMutation.mutate({ id: selectedPoolLead.id, data: { notes: e.target.value } })}
                    data-testid="input-pool-lead-notes"
                  />
                </div>

                {selectedPoolLead.email && (
                  <a href={`mailto:${selectedPoolLead.email}?subject=Your%20Dream%20Vacation%20with%20Soft%20Girl%20Travels&body=Hi%20${encodeURIComponent(selectedPoolLead.name)}%2C%0A%0AThank%20you%20for%20your%20interest%20in%20Soft%20Girl%20Travels!`}>
                    <Button variant="outline" className="w-full mt-1" data-testid="button-outreach-pool-lead">
                      <Mail className="w-4 h-4 mr-2" /> Send Outreach Email
                    </Button>
                  </a>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Yul Admin Assistant Floating Chat */}
      <div className="fixed bottom-6 right-6 z-50" data-testid="yul-admin-container">
        {yulOpen ? (
          <Card className="w-96 h-[500px] flex flex-col shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between gap-4 py-3 border-b bg-primary/5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-sm">Yul - Admin Mode</CardTitle>
                  <CardDescription className="text-xs">Your marketing assistant</CardDescription>
                </div>
              </div>
              <Button 
                size="icon" 
                variant="ghost" 
                onClick={() => setYulOpen(false)}
                data-testid="button-close-yul"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {yulHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div 
                      className={`max-w-[85%] p-3 rounded-lg text-sm ${
                        msg.role === "user" 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-muted"
                      }`}
                      data-testid={`message-yul-${i}`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      {msg.action === "list_subscribers" && msg.data && (
                        <div className="mt-2 pt-2 border-t border-border/50">
                          <p className="text-xs opacity-75">Subscribers loaded: {msg.data.length}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {yulLoading && (
                  <div className="flex justify-start">
                    <div className="bg-muted p-3 rounded-lg">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            <div className="p-3 border-t">
              <form 
                className="flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!yulMessage.trim() || yulLoading) return;
                  
                  const userMsg = yulMessage.trim();
                  setYulMessage("");
                  setYulHistory(prev => [...prev, { role: "user", content: userMsg }]);
                  setYulLoading(true);
                  
                  try {
                    const response = await apiRequest("POST", "/api/admin/yul/command", { message: userMsg });
                    const data = await response.json();
                    setYulHistory(prev => [...prev, { 
                      role: "assistant", 
                      content: data.response,
                      action: data.action,
                      data: data.data,
                    }]);
                  } catch (err: any) {
                    setYulHistory(prev => [...prev, { 
                      role: "assistant", 
                      content: "Oops! Something went wrong. Try again?" 
                    }]);
                  } finally {
                    setYulLoading(false);
                  }
                }}
              >
                <Input
                  value={yulMessage}
                  onChange={(e) => setYulMessage(e.target.value)}
                  placeholder="Ask Yul anything..."
                  disabled={yulLoading}
                  data-testid="input-yul-message"
                />
                <Button type="submit" size="icon" disabled={yulLoading} data-testid="button-send-yul">
                  <Play className="w-4 h-4" />
                </Button>
              </form>
              <div className="flex gap-1 mt-2 flex-wrap">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="text-xs h-7"
                  onClick={() => setYulMessage("check mailerlite status")}
                  data-testid="button-yul-quick-status"
                >
                  Email Status
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="text-xs h-7"
                  onClick={() => setYulMessage("list subscribers")}
                  data-testid="button-yul-quick-subscribers"
                >
                  Subscribers
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="text-xs h-7"
                  onClick={() => setYulMessage("sync leads")}
                  data-testid="button-yul-quick-sync"
                >
                  Sync Leads
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <Button 
            size="lg" 
            className="rounded-full h-14 w-14 shadow-lg"
            onClick={() => setYulOpen(true)}
            data-testid="button-open-yul"
          >
            <Sparkles className="w-6 h-6" />
          </Button>
        )}
      </div>
    </div>
  );
}
