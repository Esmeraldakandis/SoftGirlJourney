import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Heart, Sparkles, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function NewsletterSection() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast({ title: "Invalid email", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, firstName }),
      });
      if (res.ok) {
        setSubscribed(true);
        setEmail("");
        setFirstName("");
      } else {
        throw new Error("Subscribe failed");
      }
    } catch {
      toast({ title: "Something went wrong", description: "Please try again or email us directly.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 relative overflow-hidden" data-testid="newsletter-section">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-rose-100/40 to-background dark:from-primary/20 dark:via-rose-950/30 dark:to-background" />

      {/* Floating hearts */}
      {[...Array(6)].map((_, i) => (
        <Heart
          key={i}
          className="absolute text-primary/10 dark:text-primary/20 pointer-events-none animate-pulse"
          style={{
            width: 20 + i * 10,
            height: 20 + i * 10,
            left: `${5 + i * 16}%`,
            top: `${10 + (i % 3) * 35}%`,
            animationDelay: `${i * 0.5}s`,
            animationDuration: `${3 + i * 0.5}s`,
          }}
        />
      ))}

      <div className="relative container mx-auto px-4 max-w-2xl text-center">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-5">
          <Sparkles className="w-4 h-4" />
          Join the Club
        </div>

        <h2 className="text-3xl md:text-4xl font-bold mb-3">
          Get dreamy deals in your inbox
        </h2>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          Subscribe to the Soft Girl Travels newsletter for exclusive deals, destination guides, packing tips, and first access to new packages. No spam — just wanderlust.
        </p>

        {subscribed ? (
          <div className="flex flex-col items-center gap-3 py-8" data-testid="newsletter-success">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <p className="font-bold text-xl">You're in, sis!</p>
            <p className="text-muted-foreground">Welcome to the club. Check your inbox for a little something from Esmeralda.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3" data-testid="form-newsletter">
            <Input
              type="text"
              placeholder="First name (optional)"
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              className="flex-none sm:w-40"
              data-testid="input-newsletter-firstname"
            />
            <Input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="flex-1"
              data-testid="input-newsletter-email"
            />
            <Button type="submit" disabled={loading} className="shrink-0" data-testid="button-newsletter-submit">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Subscribing…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Subscribe
                </span>
              )}
            </Button>
          </form>
        )}

        <p className="text-xs text-muted-foreground mt-4">
          We respect your privacy. Unsubscribe anytime. Read our{" "}
          <a href="/privacy" className="underline hover:text-foreground" data-testid="link-newsletter-privacy">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </section>
  );
}
