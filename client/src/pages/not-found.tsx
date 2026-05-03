import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Heart, Home, Compass, ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  useEffect(() => {
    document.title = "Page Not Found | Soft Girl Travels";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex items-center justify-center px-4 pt-24 pb-20">
      <div className="max-w-lg w-full text-center">
        <div className="relative mb-8">
          <div className="text-[120px] sm:text-[160px] font-bold text-primary/10 leading-none select-none" data-testid="text-404">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
              <Heart className="w-10 h-10 text-primary fill-primary" />
            </div>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold mb-3" data-testid="heading-not-found">
          Oops! This destination doesn't exist
        </h1>
        <p className="text-muted-foreground mb-8 max-w-sm mx-auto leading-relaxed">
          Looks like this page packed its bags and caught a flight somewhere. Let us help you find your way back.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild size="lg" data-testid="button-go-home">
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" data-testid="button-explore">
            <Link href="/discover">
              <Compass className="w-4 h-4 mr-2" />
              Explore Destinations
            </Link>
          </Button>
        </div>

        <button
          onClick={() => window.history.back()}
          className="mt-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-go-back"
        >
          <ArrowLeft className="w-3 h-3" />
          Go back
        </button>
      </div>
      </div>
      <Footer />
    </div>
  );
}
