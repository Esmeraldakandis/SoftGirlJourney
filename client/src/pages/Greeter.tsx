import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plane } from "lucide-react";

const greetingScripts = [
  [
    "What brings you here...",
    "It wasn't my charm for sure...",
    "I bet it's that toxic relationship...",
    "Got you all stressed...",
    "Now you're spending your money...",
    "In all the wrong places...",
    "There there child, you're at the right place...",
    "Let your money go towards your dream destinations",
  ],
  [
    "Heyyy, look who finally showed up...",
    "Chile, you look TIRED...",
    "Let me guess... work got you pressed?",
    "Or maybe it's that situationship...",
    "Either way, you need a vacay BAD...",
    "And you know what? Period.",
    "There there child, you're at the right place...",
    "Let your money go towards your dream destinations",
  ],
  [
    "Okay okay, I see you clicking around...",
    "Acting like you wasn't stalking flights...",
    "At 2am last night...",
    "We all been there, no judgment...",
    "Life be life-ing too hard sometimes...",
    "But guess what? We got you...",
    "There there child, you're at the right place...",
    "Let your money go towards your dream destinations",
  ],
  [
    "Well well well...",
    "Another stressed soul has arrived...",
    "Is it the bills? The boss? The bae?",
    "All three? Girl, same...",
    "But we about to fix that attitude...",
    "With some vitamin SEA...",
    "There there child, you're at the right place...",
    "Let your money go towards your dream destinations",
  ],
];

interface GreeterProps {
  onComplete: () => void;
}

export default function Greeter({ onComplete }: GreeterProps) {
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [showFinale, setShowFinale] = useState(false);
  const [planeFlying, setPlaneFlying] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  
  const [script] = useState(() => 
    greetingScripts[Math.floor(Math.random() * greetingScripts.length)]
  );

  const handleSkip = useCallback(() => {
    setFadeOut(true);
    setTimeout(onComplete, 800);
  }, [onComplete]);

  useEffect(() => {
    if (showFinale) return;
    
    const timer = setTimeout(() => {
      if (currentLineIndex < script.length - 1) {
        setCurrentLineIndex(prev => prev + 1);
      } else {
        setShowFinale(true);
        setTimeout(() => {
          setPlaneFlying(true);
          setTimeout(() => {
            setFadeOut(true);
            setTimeout(onComplete, 1200);
          }, 2500);
        }, 1500);
      }
    }, 2200);

    return () => clearTimeout(timer);
  }, [currentLineIndex, script.length, showFinale, onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-hidden"
      initial={{ opacity: 1 }}
      animate={{ opacity: fadeOut ? 0 : 1 }}
      transition={{ duration: 0.8 }}
      data-testid="greeter-page"
    >
      {/* Dreamy pink gradient sky */}
      <div className="absolute inset-0 bg-gradient-to-b from-pink-200 via-pink-300 to-pink-400" />
      
      {/* Glowing sun */}
      <motion.div
        className="absolute top-[10%] right-[15%] w-32 h-32 md:w-48 md:h-48"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ 
          scale: showFinale ? 1.3 : 1, 
          opacity: 1,
        }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <div className="relative w-full h-full">
          {/* Sun glow layers */}
          <div className="absolute inset-0 rounded-full bg-yellow-200 blur-3xl opacity-60 animate-pulse" />
          <div className="absolute inset-2 rounded-full bg-yellow-300 blur-2xl opacity-70" />
          <div className="absolute inset-4 rounded-full bg-gradient-to-br from-yellow-200 via-yellow-300 to-orange-200 shadow-2xl" />
          <div className="absolute inset-8 rounded-full bg-gradient-to-br from-white via-yellow-100 to-yellow-200 opacity-80" />
        </div>
      </motion.div>

      {/* Floating clouds */}
      <Cloud 
        className="top-[5%] left-[5%]" 
        delay={0} 
        size="lg"
        showFinale={showFinale}
        direction="left"
      />
      <Cloud 
        className="top-[15%] left-[25%]" 
        delay={0.3} 
        size="md"
        showFinale={showFinale}
        direction="left"
      />
      <Cloud 
        className="top-[8%] right-[25%]" 
        delay={0.5} 
        size="lg"
        showFinale={showFinale}
        direction="right"
      />
      <Cloud 
        className="top-[20%] left-[60%]" 
        delay={0.2} 
        size="sm"
        showFinale={showFinale}
        direction="right"
      />
      <Cloud 
        className="bottom-[30%] left-[10%]" 
        delay={0.4} 
        size="md"
        showFinale={showFinale}
        direction="left"
      />
      <Cloud 
        className="bottom-[25%] right-[5%]" 
        delay={0.6} 
        size="lg"
        showFinale={showFinale}
        direction="right"
      />
      <Cloud 
        className="bottom-[40%] left-[40%]" 
        delay={0.1} 
        size="sm"
        showFinale={showFinale}
        direction="left"
      />
      <Cloud 
        className="top-[35%] left-[2%]" 
        delay={0.7} 
        size="md"
        showFinale={showFinale}
        direction="left"
      />
      <Cloud 
        className="top-[40%] right-[8%]" 
        delay={0.8} 
        size="lg"
        showFinale={showFinale}
        direction="right"
      />

      {/* Animated text */}
      <div className="absolute inset-0 flex items-center justify-center px-8">
        <AnimatePresence mode="wait">
          {!showFinale && (
            <motion.div
              key={currentLineIndex}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.9 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="text-center"
            >
              <p 
                className="text-2xl md:text-4xl lg:text-5xl font-serif text-white drop-shadow-lg"
                style={{ 
                  textShadow: "2px 2px 8px rgba(0,0,0,0.3), 0 0 40px rgba(255,255,255,0.5)",
                  fontFamily: "'Playfair Display', serif"
                }}
                data-testid={`text-greeting-${currentLineIndex}`}
              >
                {script[currentLineIndex]}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Logo reveal on finale */}
      <AnimatePresence>
        {showFinale && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute inset-0 flex flex-col items-center justify-center"
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-center"
            >
              <h1 
                className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-4"
                style={{ 
                  textShadow: "3px 3px 12px rgba(0,0,0,0.4), 0 0 60px rgba(255,255,255,0.6)",
                  fontFamily: "'Playfair Display', serif"
                }}
                data-testid="text-logo-reveal"
              >
                Soft Girl Travels
              </h1>
              <p 
                className="text-xl md:text-2xl text-white/90 italic"
                style={{ textShadow: "1px 1px 4px rgba(0,0,0,0.3)" }}
              >
                Your dream destination awaits
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flying plane animation */}
      <AnimatePresence>
        {planeFlying && (
          <motion.div
            initial={{ x: "-20%", y: "70%", rotate: -15 }}
            animate={{ 
              x: "85%", 
              y: "15%", 
              rotate: -30,
              scale: [1, 1.2, 0.3],
            }}
            transition={{ 
              duration: 2.5, 
              ease: "easeInOut",
            }}
            className="absolute text-white"
            data-testid="plane-animation"
          >
            <Plane className="w-16 h-16 md:w-24 md:h-24 drop-shadow-lg" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        onClick={handleSkip}
        className="absolute bottom-8 right-8 px-6 py-2 text-white/70 hover:text-white text-sm uppercase tracking-widest transition-colors"
        data-testid="button-skip-greeter"
      >
        Skip Intro
      </motion.button>

      {/* Progress dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
        {script.map((_, idx) => (
          <motion.div
            key={idx}
            className={`w-2 h-2 rounded-full transition-colors duration-300 ${
              idx <= currentLineIndex ? "bg-white" : "bg-white/30"
            }`}
            animate={{ 
              scale: idx === currentLineIndex ? 1.3 : 1 
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

interface CloudProps {
  className: string;
  delay: number;
  size: "sm" | "md" | "lg";
  showFinale: boolean;
  direction: "left" | "right";
}

function Cloud({ className, delay, size, showFinale, direction }: CloudProps) {
  const sizeClasses = {
    sm: "w-24 h-16 md:w-32 md:h-20",
    md: "w-36 h-24 md:w-48 md:h-32",
    lg: "w-48 h-32 md:w-64 md:h-40",
  };

  const finaleX = direction === "left" ? "-150%" : "150%";

  return (
    <motion.div
      className={`absolute ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ 
        opacity: showFinale ? 0 : 1, 
        y: 0,
        x: showFinale ? finaleX : 0,
      }}
      transition={{ 
        opacity: { duration: 0.8, delay },
        y: { duration: 1, delay },
        x: { duration: 1.5, ease: "easeInOut" },
      }}
    >
      <motion.div
        animate={{ 
          y: [0, -8, 0],
          x: [0, direction === "left" ? -5 : 5, 0],
        }}
        transition={{ 
          duration: 4 + delay, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
        className={`relative ${sizeClasses[size]}`}
      >
        {/* Cloud shape using overlapping circles */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="absolute w-full h-3/4 bottom-0 rounded-full bg-white/80 blur-sm" />
          <div className="absolute w-3/4 h-full top-0 left-1/4 rounded-full bg-white/70 blur-sm" />
          <div className="absolute w-1/2 h-3/4 top-1/4 left-0 rounded-full bg-white/75 blur-sm" />
          <div className="absolute w-2/3 h-2/3 top-0 right-1/4 rounded-full bg-white/85 blur-sm" />
          {/* Inner glow */}
          <div className="absolute w-3/4 h-1/2 bottom-1/4 rounded-full bg-pink-100/50 blur-md" />
        </div>
      </motion.div>
    </motion.div>
  );
}
