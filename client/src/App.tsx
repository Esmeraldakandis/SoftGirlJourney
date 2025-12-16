import { Switch, Route } from "wouter";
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
      <Route path="/admin/login" component={AdminLogin} />
      <ProtectedRoute path="/admin" component={AdminDashboard} adminOnly />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <ChatProvider>
            <Toaster />
            <Router />
          </ChatProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
