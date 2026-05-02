import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import logoMascot from "@assets/generated_images/soft_girl_mascot_logo.png";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home", isRoute: true },
    { href: "/discover", label: "Discover", isRoute: true },
    { href: "/services", label: "Services", isRoute: true },
    { href: "/deals", label: "Deals", isRoute: true },
    { href: "/blog", label: "Blog", isRoute: true },
    { href: "/about", label: "About", isRoute: true },
    { href: "/contact", label: "Contact", isRoute: true },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <img 
              src={logoMascot} 
              alt="Soft Girl Travels mascot" 
              className="w-10 h-10 rounded-full object-cover group-hover:scale-105 transition-transform"
            />
            <div className="flex flex-col">
              <span className="font-semibold text-lg leading-tight" data-testid="text-logo">
                Soft Girl Travels
              </span>
              <span className="text-[10px] text-primary font-medium tracking-wider hidden sm:block">
                WANDER WITH LOVE
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              link.isRoute ? (
                <Link
                  key={link.label}
                  href={link.href}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover-elevate active-elevate-2 rounded-md transition-colors"
                  data-testid={`link-nav-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover-elevate active-elevate-2 rounded-md transition-colors"
                  data-testid={`link-nav-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </a>
              )
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Button
              className="hidden sm:inline-flex"
              onClick={() => document.getElementById("destinations")?.scrollIntoView({ behavior: "smooth" })}
              data-testid="button-book-tour-header"
            >
              Book a Tour
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background">
          <nav className="flex flex-col p-4 gap-1">
            {navLinks.map((link) => (
              link.isRoute ? (
                <Link
                  key={link.label}
                  href={link.href}
                  className="px-4 py-3 text-sm font-medium text-muted-foreground hover-elevate active-elevate-2 rounded-md"
                  onClick={() => setMobileMenuOpen(false)}
                  data-testid={`link-nav-mobile-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="px-4 py-3 text-sm font-medium text-muted-foreground hover-elevate active-elevate-2 rounded-md"
                  onClick={() => setMobileMenuOpen(false)}
                  data-testid={`link-nav-mobile-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </a>
              )
            ))}
            <Button 
              className="mt-4 w-full" 
              onClick={() => {
                setMobileMenuOpen(false);
                document.getElementById("destinations")?.scrollIntoView({ behavior: "smooth" });
              }}
              data-testid="button-book-tour-mobile"
            >
              Book a Tour
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
