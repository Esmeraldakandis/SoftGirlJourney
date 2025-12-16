import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { Deal } from "@shared/schema";
import { Tag, Repeat, Users, Heart, Clock, Flame, Star, Lock, Sparkles, Mail, ArrowRight, Check } from "lucide-react";
import { motion } from "framer-motion";

const iconMap = {
  repeat: Repeat,
  users: Users,
  heart: Heart,
};

const TESTIMONIALS = [
  { name: "Sarah M.", text: "Saved $800 on my honeymoon!", avatar: "S" },
  { name: "Jessica T.", text: "Best deal I've ever gotten!", avatar: "J" },
  { name: "Mia K.", text: "Absolutely worth it!", avatar: "M" },
];

const SPOTS_REMAINING = [3, 5, 2, 4, 6, 3, 2, 5, 4, 3];

function CountdownTimer({ endDate }: { endDate: Date }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = endDate.getTime() - new Date().getTime();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  return (
    <div className="flex gap-1 text-xs">
      <div className="bg-primary/10 px-2 py-1 rounded text-center min-w-[36px]">
        <span className="font-bold text-primary">{timeLeft.days}</span>
        <span className="text-muted-foreground">d</span>
      </div>
      <div className="bg-primary/10 px-2 py-1 rounded text-center min-w-[36px]">
        <span className="font-bold text-primary">{timeLeft.hours}</span>
        <span className="text-muted-foreground">h</span>
      </div>
      <div className="bg-primary/10 px-2 py-1 rounded text-center min-w-[36px]">
        <span className="font-bold text-primary">{timeLeft.minutes}</span>
        <span className="text-muted-foreground">m</span>
      </div>
      <div className="bg-primary/10 px-2 py-1 rounded text-center min-w-[36px] animate-pulse">
        <span className="font-bold text-primary">{timeLeft.seconds}</span>
        <span className="text-muted-foreground">s</span>
      </div>
    </div>
  );
}

function DealSkeleton() {
  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        <Skeleton className="w-16 h-16 rounded-full shrink-0" />
        <div className="flex-1">
          <Skeleton className="h-6 w-20 mb-3" />
          <Skeleton className="h-5 w-48 mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    </Card>
  );
}

export function DealsSection() {
  const { data: deals = [], isLoading } = useQuery<Deal[]>({
    queryKey: ['/api/deals'],
  });
  
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  
  const dealEndDates = [
    new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
  ];

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubscribed(true);
      setTimeout(() => {
        setShowUnlockModal(false);
        setIsSubscribed(false);
        setEmail("");
      }, 2000);
    }
  };

  return (
    <section id="deals" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background to-card relative overflow-hidden">
      <div className="absolute top-20 left-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-64 h-64 bg-pink-500/5 rounded-full blur-3xl" />
      
      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-pink-500/20 text-primary mb-4"
          >
            <Flame className="w-4 h-4 animate-pulse" />
            <span className="text-sm font-medium">Limited Time Offers</span>
            <Flame className="w-4 h-4 animate-pulse" />
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-bold mb-4"
            data-testid="text-section-title-deals"
          >
            Exclusive Deals & Discounts
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Grab these amazing offers before they're gone! Our most popular deals sell out fast.
          </motion.p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <DealSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {deals.map((deal, index) => {
              const Icon = iconMap[deal.icon as keyof typeof iconMap];
              const testimonial = TESTIMONIALS[index % TESTIMONIALS.length];
              const spots = SPOTS_REMAINING[index % SPOTS_REMAINING.length];
              
              return (
                <motion.div
                  key={deal.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className="relative overflow-visible hover-elevate active-elevate-2 transition-all duration-300 h-full flex flex-col"
                    data-testid={`card-deal-${deal.id}`}
                  >
                    <div className="absolute -top-3 -right-3 z-10">
                      <Badge variant="destructive" className="gap-1 shadow-lg animate-pulse">
                        <Flame className="w-3 h-3" />
                        Hot Deal
                      </Badge>
                    </div>
                    
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-primary to-pink-500 shrink-0 shadow-lg">
                          <Icon className="w-7 h-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary text-primary-foreground text-lg font-bold mb-2">
                            {deal.discount}% OFF
                          </div>
                          <h3 className="text-lg font-semibold" data-testid={`text-deal-title-${deal.id}`}>
                            {deal.title}
                          </h3>
                        </div>
                      </div>
                      
                      <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-1">
                        {deal.description}
                      </p>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 p-3 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-2 text-sm">
                            <Clock className="w-4 h-4 text-primary" />
                            <span className="font-medium">Ends in:</span>
                          </div>
                          <CountdownTimer endDate={dealEndDates[index]} />
                        </div>
                        
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="outline" className="gap-1 text-destructive border-destructive/30">
                            <Flame className="w-3 h-3" />
                            Only {spots} spots left!
                          </Badge>
                          <div className="flex -space-x-2">
                            {[...Array(3)].map((_, i) => (
                              <div key={i} className="w-6 h-6 rounded-full bg-gradient-to-br from-primary/30 to-pink-500/30 border-2 border-background flex items-center justify-center text-[10px] font-medium">
                                {String.fromCharCode(65 + i)}
                              </div>
                            ))}
                            <div className="w-6 h-6 rounded-full bg-muted border-2 border-background flex items-center justify-center text-[10px]">
                              +{12 + index}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-2 p-3 bg-primary/5 rounded-lg border border-primary/10">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-pink-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {testimonial.avatar}
                          </div>
                          <div>
                            <div className="flex items-center gap-1 mb-1">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground italic">"{testimonial.text}"</p>
                            <p className="text-xs font-medium mt-1">- {testimonial.name}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-12 text-center"
        >
          <Card className="inline-block p-8 bg-gradient-to-r from-primary/10 via-pink-500/10 to-primary/10 border-primary/20 max-w-lg">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Lock className="w-6 h-6 text-primary" />
              <Sparkles className="w-5 h-5 text-pink-500" />
            </div>
            <h3 className="text-xl font-bold mb-2">Want Even Better Deals?</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Unlock exclusive member-only discounts up to <span className="text-primary font-bold">40% off</span>! 
              Be the first to know about flash sales and secret deals.
            </p>
            <Button 
              onClick={() => setShowUnlockModal(true)}
              size="lg"
              className="gap-2 w-full sm:w-auto"
              data-testid="button-unlock-deals"
            >
              <Lock className="w-4 h-4" />
              Unlock Private Deals
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Card>
        </motion.div>
      </div>

      <Dialog open={showUnlockModal} onOpenChange={setShowUnlockModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Unlock Exclusive Deals
            </DialogTitle>
            <DialogDescription>
              Join our VIP list for member-only discounts and early access to flash sales!
            </DialogDescription>
          </DialogHeader>
          
          {!isSubscribed ? (
            <form onSubmit={handleUnlock} className="space-y-4">
              <div className="space-y-2">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                    data-testid="input-unlock-email"
                  />
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Up to 40% off exclusive deals</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Early access to flash sales</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Free travel planning tips</span>
                </div>
              </div>
              
              <Button type="submit" className="w-full gap-2" data-testid="button-submit-unlock">
                <Sparkles className="w-4 h-4" />
                Unlock My Deals
              </Button>
              
              <p className="text-xs text-muted-foreground text-center">
                We respect your privacy. Unsubscribe anytime.
              </p>
            </form>
          ) : (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-primary" />
              </div>
              <h4 className="text-lg font-semibold mb-2">You're In!</h4>
              <p className="text-muted-foreground text-sm">
                Check your inbox for your exclusive deals!
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
