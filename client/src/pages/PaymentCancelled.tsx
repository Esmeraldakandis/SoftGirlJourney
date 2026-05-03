import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { XCircle, Home, ArrowLeft, Heart } from "lucide-react";

export default function PaymentCancelled() {
  const searchParams = new URLSearchParams(window.location.search);
  const tourId = searchParams.get('tour_id');

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex items-center justify-center p-4 pt-24 pb-16">
        <Card className="max-w-lg w-full">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-10 h-10 text-orange-600" />
            </div>

            <h1 className="text-2xl font-bold mb-2" data-testid="text-cancelled-title">
              No worries — it happens!
            </h1>
            <p className="text-muted-foreground mb-6">
              Your payment was not completed and no charges were made. You can try again or reach out to Esmeralda for a personalized booking.
            </p>

            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 mb-6 text-sm text-muted-foreground">
              <Heart className="w-5 h-5 text-primary mx-auto mb-2" />
              <p>Need help? Email <a href="mailto:esmeralakandis@soft-girl-living.com" className="text-primary hover:underline">esmeralakandis@soft-girl-living.com</a></p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {tourId && (
                <Link href={`/book/${tourId}`} className="flex-1">
                  <Button variant="outline" className="w-full" data-testid="button-try-again">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Try Again
                  </Button>
                </Link>
              )}
              <Link href="/" className="flex-1">
                <Button className="w-full" data-testid="button-back-home">
                  <Home className="w-4 h-4 mr-2" />
                  Back to Home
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
