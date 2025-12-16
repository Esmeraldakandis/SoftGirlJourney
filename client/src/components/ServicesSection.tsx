import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Heart, Sparkles, Users, Gem, Plane, Sun, 
  ChevronRight, Check, Star, MapPin, Camera
} from "lucide-react";
import { useChatContext } from "@/lib/chatContext";
import { motion, AnimatePresence } from "framer-motion";

const TRAVEL_PERSONAS = [
  {
    id: "solo",
    name: "Solo Luxe",
    icon: Gem,
    color: "from-purple-500 to-pink-500",
    description: "Indulgent solo adventures with spa days and fine dining",
    highlights: ["Boutique hotels", "Spa retreats", "Private tours", "Fine dining"],
    image: "/attached_assets/stock_images/maui_hawaii_gorgeous_8a1dc102.jpg"
  },
  {
    id: "girls",
    name: "Girls Getaway",
    icon: Users,
    color: "from-pink-500 to-rose-500",
    description: "Epic adventures with your besties - memories that last forever",
    highlights: ["Group activities", "Beach clubs", "Shopping sprees", "Nightlife"],
    image: "/attached_assets/stock_images/aruba_caribbean_crys_49ab3d87.jpg"
  },
  {
    id: "honeymoon",
    name: "Honeymoon",
    icon: Heart,
    color: "from-rose-500 to-red-500",
    description: "Romance-filled escapes for newlyweds and couples",
    highlights: ["Romantic dinners", "Sunset cruises", "Couples spa", "Private villas"],
    image: "/attached_assets/stock_images/luxury_honeymoon_cou_14a1a967.jpg"
  }
];

const JOURNEY_STEPS = [
  { id: 1, name: "Dream", icon: Star, description: "Share your travel dreams with us" },
  { id: 2, name: "Curate", icon: MapPin, description: "We craft your perfect itinerary" },
  { id: 3, name: "Indulge", icon: Camera, description: "Experience pure travel bliss" }
];

export function ServicesSection() {
  const [selectedPersona, setSelectedPersona] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showConfetti, setShowConfetti] = useState(false);
  const { openChat } = useChatContext();

  const handlePersonaSelect = (personaId: string) => {
    setSelectedPersona(personaId);
    setCurrentStep(2);
  };

  const handleStartJourney = () => {
    const persona = TRAVEL_PERSONAS.find(p => p.id === selectedPersona);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2000);
    
    const messages: Record<string, string> = {
      solo: "I'm dreaming of a luxurious solo adventure! I want spa days, fine dining, and a little \"me time\" in a beautiful destination.",
      girls: "Planning a girls trip! We want beach vibes, fun activities, and lots of amazing memories with my besties!",
      honeymoon: "We're planning our honeymoon and want the most romantic getaway ever! Think sunsets, private dinners, and pure romance."
    };
    
    openChat(messages[selectedPersona || "solo"] || messages.solo);
  };

  const resetSelection = () => {
    setSelectedPersona(null);
    setCurrentStep(1);
  };

  return (
    <section id="services" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background to-card relative overflow-hidden">
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none z-50">
          {[...Array(30)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-3 h-3 rounded-full"
              initial={{ 
                x: "50%", 
                y: "50%", 
                scale: 0,
                backgroundColor: ["#ec4899", "#f472b6", "#f9a8d4", "#fce7f3"][i % 4]
              }}
              animate={{ 
                x: `${Math.random() * 100}%`, 
                y: `${Math.random() * 100}%`,
                scale: [0, 1, 0],
                rotate: Math.random() * 360
              }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          ))}
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-pink-500/20 text-primary mb-4"
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Soft Girl Travel Studio</span>
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-bold mb-4"
            data-testid="text-section-title-services"
          >
            Design Your Dream Escape
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Three simple steps to your perfect getaway. Choose your vibe, and let us handle the rest!
          </motion.p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="flex justify-center mb-12"
        >
          <div className="flex items-center gap-2 md:gap-4 p-3 rounded-full bg-card border">
            {JOURNEY_STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center gap-2 md:gap-4">
                <div className="flex items-center gap-2">
                  <div 
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                      currentStep >= step.id 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {currentStep > step.id ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <step.icon className="w-5 h-5" />
                    )}
                  </div>
                  <div className="hidden md:block">
                    <p className={`text-sm font-medium ${currentStep >= step.id ? "text-primary" : "text-muted-foreground"}`}>
                      {step.name}
                    </p>
                    <p className="text-xs text-muted-foreground hidden lg:block">{step.description}</p>
                  </div>
                </div>
                {index < JOURNEY_STEPS.length - 1 && (
                  <ChevronRight className={`w-4 h-4 ${currentStep > step.id ? "text-primary" : "text-muted-foreground"}`} />
                )}
              </div>
            ))}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {!selectedPersona ? (
            <motion.div
              key="personas"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {TRAVEL_PERSONAS.map((persona, index) => (
                <motion.div
                  key={persona.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className="group overflow-visible hover-elevate active-elevate-2 transition-all duration-300 cursor-pointer h-full"
                    onClick={() => handlePersonaSelect(persona.id)}
                    data-testid={`card-persona-${persona.id}`}
                  >
                    <div className="relative overflow-hidden rounded-t-lg">
                      <div className={`absolute inset-0 bg-gradient-to-br ${persona.color} opacity-20 group-hover:opacity-30 transition-opacity`} />
                      <img
                        src={persona.image}
                        alt={persona.name}
                        className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-4 right-4">
                        <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${persona.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                          <persona.icon className="w-6 h-6" />
                        </div>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                        {persona.name}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4">
                        {persona.description}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {persona.highlights.map((highlight) => (
                          <Badge key={highlight} variant="secondary" className="text-xs">
                            {highlight}
                          </Badge>
                        ))}
                      </div>
                      <Button className="w-full mt-4 gap-2 group-hover:bg-primary/90" data-testid={`button-select-${persona.id}`}>
                        Choose This Vibe
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="selected"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl mx-auto"
            >
              {(() => {
                const persona = TRAVEL_PERSONAS.find(p => p.id === selectedPersona);
                if (!persona) return null;
                
                return (
                  <Card className="overflow-hidden" data-testid="card-selected-persona">
                    <div className="relative h-48">
                      <img
                        src={persona.image}
                        alt={persona.name}
                        className="w-full h-full object-cover"
                      />
                      <div className={`absolute inset-0 bg-gradient-to-t ${persona.color} opacity-60`} />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white">
                          <persona.icon className="w-16 h-16 mx-auto mb-3 drop-shadow-lg" />
                          <h3 className="text-2xl font-bold drop-shadow-lg">{persona.name}</h3>
                        </div>
                      </div>
                    </div>
                    <div className="p-8 text-center">
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
                        <Check className="w-4 h-4" />
                        <span className="text-sm font-medium">Great Choice!</span>
                      </div>
                      <h4 className="text-xl font-semibold mb-2">Ready to Start Planning?</h4>
                      <p className="text-muted-foreground mb-6">
                        Chat with Yul, our travel expert, to design your perfect {persona.name.toLowerCase()} experience!
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Button
                          onClick={handleStartJourney}
                          size="lg"
                          className="gap-2"
                          data-testid="button-start-journey"
                        >
                          <Sparkles className="w-5 h-5" />
                          Start My Journey
                          <Plane className="w-5 h-5" />
                        </Button>
                        <Button
                          onClick={resetSelection}
                          variant="outline"
                          size="lg"
                          data-testid="button-change-persona"
                        >
                          Choose Different Vibe
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-16 text-center"
        >
          <Card className="inline-block p-6 bg-gradient-to-r from-primary/5 via-pink-500/5 to-primary/5 border-primary/20">
            <div className="flex items-center justify-center gap-3 mb-3">
              <Sun className="w-5 h-5 text-primary animate-pulse" />
              <h3 className="text-lg font-semibold">Not Sure What You Want?</h3>
              <Sun className="w-5 h-5 text-primary animate-pulse" />
            </div>
            <p className="text-muted-foreground text-sm mb-4 max-w-md">
              Let Yul help you discover your perfect travel style and dream destination!
            </p>
            <Button 
              onClick={() => openChat("I'm not sure what kind of trip I want yet. Can you help me figure out what would be perfect for me?")}
              variant="outline"
              className="gap-2"
              data-testid="button-discover-style"
            >
              <Heart className="h-4 w-4" />
              Discover My Travel Style
            </Button>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
