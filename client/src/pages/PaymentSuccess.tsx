import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import type { Booking } from "@shared/schema";
import { format } from "date-fns";
import { 
  CheckCircle2, 
  Calendar, 
  Users, 
  Mail, 
  Phone,
  Home,
  MapPin,
  CreditCard,
  Loader2
} from "lucide-react";

export default function PaymentSuccess() {
  const [, navigate] = useLocation();
  const [verifying, setVerifying] = useState(true);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);

  const searchParams = new URLSearchParams(window.location.search);
  const sessionId = searchParams.get('session_id');
  const bookingId = searchParams.get('booking_id');

  useEffect(() => {
    async function verifyPayment() {
      if (!sessionId) {
        setError("Invalid payment session");
        setVerifying(false);
        return;
      }

      try {
        const response = await fetch(`/api/verify-payment/${sessionId}`);
        const data = await response.json();
        
        if (data.success && data.booking) {
          setBooking(data.booking);
        } else {
          setError("Payment verification failed. Please contact support.");
        }
      } catch (err) {
        setError("Failed to verify payment. Please contact support.");
      } finally {
        setVerifying(false);
      }
    }

    verifyPayment();
  }, [sessionId]);

  if (verifying) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-lg w-full">
          <CardContent className="p-8 text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <h2 className="text-xl font-semibold">Verifying your payment...</h2>
            <p className="text-muted-foreground mt-2">Please wait while we confirm your booking.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-lg w-full">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CreditCard className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Payment Verification Issue</h2>
            <p className="text-muted-foreground mb-6">{error || "Unable to verify payment"}</p>
            <Link href="/">
              <Button data-testid="button-back-home">
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex items-center justify-center p-4 pt-24 pb-16">
      <Card className="max-w-lg w-full">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>

          <h1 className="text-2xl font-bold mb-2" data-testid="text-payment-success-title">
            Payment Successful!
          </h1>
          <p className="text-muted-foreground mb-6">
            Your booking has been confirmed and payment received. We're excited to help make your dream trip a reality!
          </p>

          <div className="bg-muted/50 rounded-md p-4 mb-6 text-left">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-primary" />
              <span className="font-semibold text-lg" data-testid="text-tour-name">{booking.tourName}</span>
            </div>
            
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <div>
                  <span className="text-muted-foreground">Start Date: </span>
                  <span className="font-medium" data-testid="text-start-date">
                    {format(new Date(booking.startDate), "MMMM d, yyyy")}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 text-muted-foreground" />
                <div>
                  <span className="text-muted-foreground">Travelers: </span>
                  <span className="font-medium" data-testid="text-travelers">{booking.travelers}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <div>
                  <span className="text-muted-foreground">Email: </span>
                  <span className="font-medium" data-testid="text-email">{booking.email}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center p-4 bg-green-50 dark:bg-green-950/20 rounded-md mb-6">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-green-600" />
              <span className="text-green-700 dark:text-green-400 font-medium">Payment Complete</span>
            </div>
            <span className="text-2xl font-bold text-green-600" data-testid="text-total-price">
              ${booking.totalPrice.toLocaleString()}
            </span>
          </div>

          <div className="text-sm text-muted-foreground mb-6">
            <p>Booking Reference: <span className="font-mono font-medium" data-testid="text-booking-id">{booking.id.slice(0, 8).toUpperCase()}</span></p>
            <p className="mt-2">A confirmation email will be sent to {booking.email}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full" data-testid="button-back-home">
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <Link href="/#destinations" className="flex-1">
              <Button className="w-full" data-testid="button-explore-more">
                Explore More Tours
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
      </div>
      <Footer />
    </div>
  );
}
