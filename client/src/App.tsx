import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import TourDetails from "@/pages/TourDetails";
import BookTour from "@/pages/BookTour";
import BookingConfirmation from "@/pages/BookingConfirmation";
import PaymentSuccess from "@/pages/PaymentSuccess";
import PaymentCancelled from "@/pages/PaymentCancelled";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import Blog from "@/pages/Blog";
import BlogPostPage from "@/pages/BlogPost";
import ClientPortal from "@/pages/ClientPortal";
import DestinationDiscovery from "@/pages/DestinationDiscovery";
import Deals from "@/pages/Deals";
import Services from "@/pages/Services";
import Greeter from "@/pages/Greeter";
import Calendar from "@/pages/Calendar";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Contact from "@/pages/Contact";
import About from "@/pages/About";
import { FloatingCTA } from "@/components/FloatingCTA";
import { WeatherWidget } from "@/components/WeatherWidget";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";
import { ChatProvider } from "@/lib/chatContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/tour/:id" component={TourDetails} />
      <Route path="/book/:id" component={BookTour} />
      <Route path="/booking-confirmation/:id" component={BookingConfirmation} />
      <Route path="/payment-success" component={PaymentSuccess} />
      <Route path="/payment-cancelled" component={PaymentCancelled} />
      <Route path="/discover" component={DestinationDiscovery} />
      <Route path="/deals" component={Deals} />
      <Route path="/services" component={Services} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPostPage} />
      <Route path="/portal/:tripId" component={ClientPortal} />
      <Route path="/calendar" component={Calendar} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/contact" component={Contact} />
      <Route path="/about" component={About} />
      <Route path="/admin/login" component={AdminLogin} />
      <ProtectedRoute path="/admin" component={AdminDashboard} adminOnly />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [location] = useLocation();
  const [showGreeter, setShowGreeter] = useState(() => {
    // Only show greeter on homepage and if not already seen this session
    const hasSeenGreeter = sessionStorage.getItem("hasSeenGreeter");
    // Check if initial load is on homepage
    const isInitialHomepage = window.location.pathname === "/";
    return !hasSeenGreeter && isInitialHomepage;
  });

  const handleGreeterComplete = () => {
    sessionStorage.setItem("hasSeenGreeter", "true");
    setShowGreeter(false);
  };

  // Mark greeter as seen if user navigates away from homepage
  useEffect(() => {
    if (location !== "/" && showGreeter) {
      sessionStorage.setItem("hasSeenGreeter", "true");
      setShowGreeter(false);
    }
  }, [location, showGreeter]);

  // Only show greeter on the homepage
  const isHomePage = location === "/";
  const shouldShowGreeter = showGreeter && isHomePage;

  const isAdminPage = location.startsWith("/admin");

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <ChatProvider>
            <Toaster />
            {shouldShowGreeter && <Greeter onComplete={handleGreeterComplete} />}
            <Router />
            {!shouldShowGreeter && !isAdminPage && <FloatingCTA />}
            {!isAdminPage && <WeatherWidget />}
          </ChatProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
