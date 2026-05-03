import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Send } from "lucide-react";
import { SiFacebook, SiInstagram, SiX, SiYoutube, SiSnapchat } from "react-icons/si";
import { Link } from "wouter";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import logoMascot from "@assets/generated_images/soft_girl_mascot_logo.png";

export function Footer() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleNewsletterSubmit = async () => {
    if (!email || !email.includes("@")) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      
      if (response.ok) {
        toast({
          title: "Subscribed!",
          description: "Thanks for joining our travel community!",
        });
        setEmail("");
      } else {
        throw new Error("Failed to subscribe");
      }
    } catch {
      toast({
        title: "Oops!",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const quickLinks = [
    { label: "Home", href: "/", isRoute: true },
    { label: "About", href: "/about", isRoute: true },
    { label: "Services", href: "/services", isRoute: true },
    { label: "Deals", href: "/deals", isRoute: true },
    { label: "Blog", href: "/blog", isRoute: true },
    { label: "Discover", href: "/discover", isRoute: true },
    { label: "Contact", href: "/contact", isRoute: true },
  ];

  const destinations = [
    { name: "Sedona & Grand Canyon", href: "/tour/1" },
    { name: "Blue Ridge Mountains", href: "/tour/2" },
    { name: "Hawaii Island Hopper", href: "/tour/3" },
    { name: "ABC Islands (Aruba)", href: "/tour/4" },
    { name: "Rio de Janeiro, Brazil", href: "/tour/5" },
    { name: "Maui Paradise", href: "/tour/6" },
    { name: "Jamaica Reggae & Beaches", href: "/tour/7" },
    { name: "Punta Cana, Dominican Rep.", href: "/tour/8" },
    { name: "Paris — City of Love", href: "/tour/9" },
    { name: "Bali Soul Retreat", href: "/tour/10" },
  ];

  const socialLinks = [
    { icon: SiFacebook, href: "https://facebook.com", label: "Facebook" },
    { icon: SiInstagram, href: "https://instagram.com", label: "Instagram" },
    { icon: SiSnapchat, href: "https://snapchat.com", label: "Snapchat" },
    { icon: SiYoutube, href: "https://youtube.com", label: "YouTube" },
    { icon: SiX, href: "https://x.com", label: "X" },
  ];

  return (
    <footer className="bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <img 
                src={logoMascot} 
                alt="Soft Girl Travels mascot" 
                className="w-10 h-10 rounded-full object-cover"
              />
              <span className="font-semibold text-lg">Soft Girl Travels</span>
            </div>
            <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
              Ignite your wanderlust and unlock a world of possibilities. We offer curated travel experiences for every type of traveler.
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    className="flex items-center justify-center w-9 h-9 rounded-full bg-muted hover-elevate active-elevate-2 transition-colors"
                    aria-label={social.label}
                    data-testid={`link-social-${social.label.toLowerCase()}`}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  {link.isRoute ? (
                    <Link
                      href={link.href}
                      className="text-muted-foreground text-sm hover:text-foreground transition-colors"
                      data-testid={`link-footer-${link.label.toLowerCase()}`}
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      href={link.href}
                      className="text-muted-foreground text-sm hover:text-foreground transition-colors"
                      data-testid={`link-footer-${link.label.toLowerCase()}`}
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Destinations</h3>
            <ul className="space-y-3">
              {destinations.map((dest) => (
                <li key={dest.name}>
                  <Link
                    href={dest.href}
                    className="text-muted-foreground text-sm hover:text-foreground transition-colors"
                    data-testid={`link-destination-${dest.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                  >
                    {dest.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Newsletter</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Subscribe to get the latest travel deals and tips delivered to your inbox.
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Enter your email"
                className="flex-1"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleNewsletterSubmit()}
                data-testid="input-newsletter-email"
              />
              <Button 
                size="icon" 
                onClick={handleNewsletterSubmit}
                disabled={isSubmitting}
                data-testid="button-newsletter-submit"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>

            <div className="mt-6">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span>esmeralakandis@soft-girl-living.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-muted-foreground text-sm text-center sm:text-left">
              &copy; {new Date().getFullYear()} Soft Girl Travels. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link
                href="/privacy"
                className="text-muted-foreground text-sm hover:text-foreground transition-colors"
                data-testid="link-footer-privacy"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-muted-foreground text-sm hover:text-foreground transition-colors"
                data-testid="link-footer-terms"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
