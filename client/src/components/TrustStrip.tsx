import { Shield, Clock, Heart, Award, Globe, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function useCountUp(target: number, duration = 1800, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

function StatCounter({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const count = useCountUp(value, 2000, visible);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="text-center group" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary mb-1 tabular-nums">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-sm text-muted-foreground font-medium">{label}</div>
    </div>
  );
}

const badges = [
  { icon: Shield, label: "Secure Booking", desc: "SSL encrypted & protected payments" },
  { icon: Clock, label: "24/7 Support", desc: "We're here whenever you need us" },
  { icon: Heart, label: "Curated With Love", desc: "Every itinerary hand-crafted" },
  { icon: Award, label: "Best Price Promise", desc: "We'll match any comparable offer" },
  { icon: Globe, label: "60+ Destinations", desc: "Worldwide network of local experts" },
  { icon: Star, label: "5-Star Experience", desc: "Consistently rated by travelers" },
];

export function TrustStrip() {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-card border-y border-border" data-testid="section-trust">
      <div className="max-w-7xl mx-auto">

        {/* Animated Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-14">
          <StatCounter value={460} suffix="+" label="Happy Travelers" />
          <StatCounter value={60} suffix="+" label="Destinations" />
          <StatCounter value={100} suffix="%" label="Custom Trips" />
          <StatCounter value={9600} suffix="+" label="Community Members" />
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-12">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground font-medium tracking-wider uppercase px-3">Why travelers choose us</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Trust Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {badges.map(({ icon: Icon, label, desc }) => (
            <div
              key={label}
              className="flex flex-col items-center text-center p-4 rounded-xl bg-background border border-border hover:border-primary/30 hover:shadow-sm transition-all group"
              data-testid={`badge-${label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <p className="text-xs font-semibold mb-1">{label}</p>
              <p className="text-[11px] text-muted-foreground leading-snug hidden sm:block">{desc}</p>
            </div>
          ))}
        </div>

        {/* Press / Social Proof Strip */}
        <div className="mt-12 pt-10 border-t border-border">
          <p className="text-center text-xs text-muted-foreground uppercase tracking-widest mb-6 font-medium">
            Trusted by travelers from
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 opacity-60">
            {["New York", "Los Angeles", "Miami", "Chicago", "Houston", "Atlanta", "Las Vegas", "San Diego"].map(city => (
              <span key={city} className="text-sm font-semibold text-muted-foreground" data-testid={`city-${city.toLowerCase().replace(/\s+/g, "-")}`}>
                {city}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
