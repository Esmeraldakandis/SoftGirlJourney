import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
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
  MapPin
} from "lucide-react";

function ConfirmationSkeleton() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        <Skeleton className="h-[500px] w-full" />
      </div>
    </div>
  );
}

export default function BookingConfirmation() {
  const [, params] = useRoute("/booking-confirmation/:id");
  const bookingId = params?.id;

  const { data: booking, isLoading } = useQuery<Booking>({
    queryKey: ['/api/bookings', bookingId],
    enabled: !!bookingId,
  });

  if (isLoading) {
    return <ConfirmationSkeleton />;
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Booking not found</h2>
          <Link href="/">
            <Button data-testid="button-back-home">
              <Home className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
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

          <h1 className="text-2xl font-bold mb-2" data-testid="text-confirmation-title">
            Booking Confirmed!
          </h1>
          <p className="text-muted-foreground mb-6">
            Thank you for booking with Soft Girl Travels. We're excited to help make your dream trip a reality!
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

              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <div>
                  <span className="text-muted-foreground">Phone: </span>
                  <span className="font-medium" data-testid="text-phone">{booking.phone}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center p-4 bg-primary/5 rounded-md mb-6">
            <span className="text-muted-foreground">Total Amount</span>
            <span className="text-2xl font-bold text-primary" data-testid="text-total-price">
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
