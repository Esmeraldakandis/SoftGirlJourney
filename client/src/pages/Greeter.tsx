import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plane } from "lucide-react";
import cloudBg from "@assets/IMG_1808_1765975787100.webp";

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
      {/* Fluffy pink cloud background image */}
      <motion.div 
        className="absolute inset-0"
        animate={{ 
          scale: showFinale ? 1.1 : 1,
        }}
        transition={{ duration: 2, ease: "easeInOut" }}
      >
        <img 
          src={cloudBg} 
          alt="" 
          className="w-full h-full object-cover"
        />
        {/* Dreamy overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-pink-500/20 via-transparent to-pink-600/30" />
      </motion.div>
      
      {/* Glowing sun */}
      <motion.div
        className="absolute top-[8%] right-[10%] w-24 h-24 md:w-40 md:h-40"
        initial={{ scale: 0, opacity: 0, rotate: 0 }}
        animate={{ 
          scale: showFinale ? 1.5 : 1, 
          opacity: showFinale ? 1 : 0.9,
          rotate: showFinale ? 180 : 0,
        }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        <div className="relative w-full h-full">
          <div className="absolute inset-0 rounded-full bg-yellow-200 blur-3xl opacity-70 animate-pulse" />
          <div className="absolute inset-2 rounded-full bg-gradient-to-br from-yellow-100 via-yellow-200 to-orange-300 blur-xl opacity-80" />
          <div className="absolute inset-4 rounded-full bg-gradient-to-br from-white via-yellow-100 to-yellow-300" />
        </div>
      </motion.div>

      {/* Animated text */}
      <div className="absolute inset-0 flex items-center justify-center px-6 md:px-12">
        <AnimatePresence mode="wait">
          {!showFinale && (
            <motion.div
              key={currentLineIndex}
              initial={{ opacity: 0, y: 40, scale: 0.85, rotateX: 15 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, y: -40, scale: 0.85, rotateX: -15 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="text-center max-w-4xl"
            >
              <p 
                className="text-3xl md:text-5xl lg:text-6xl font-light tracking-wide leading-relaxed"
                style={{ 
                  color: "white",
                  textShadow: "0 4px 20px rgba(0,0,0,0.4), 0 0 60px rgba(255,182,193,0.6), 0 0 100px rgba(255,105,180,0.3)",
                  fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                  fontStyle: "italic",
                  letterSpacing: "0.02em",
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
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex flex-col items-center justify-center"
          >
            {/* Radial glow behind logo */}
            <motion.div 
              className="absolute w-[600px] h-[600px] rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(255,182,193,0.4) 0%, rgba(255,105,180,0.2) 40%, transparent 70%)",
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1.5, opacity: 1 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="text-center relative z-10"
            >
              <h1 
                className="text-5xl md:text-7xl lg:text-8xl font-light tracking-wider mb-6"
                style={{ 
                  color: "white",
                  textShadow: "0 6px 30px rgba(0,0,0,0.5), 0 0 80px rgba(255,182,193,0.7), 0 0 120px rgba(255,105,180,0.4)",
                  fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                  fontWeight: 300,
                  letterSpacing: "0.08em",
                }}
                data-testid="text-logo-reveal"
              >
                Soft Girl Travels
              </h1>
              <motion.p 
                className="text-xl md:text-2xl lg:text-3xl font-light tracking-widest uppercase"
                style={{ 
                  color: "rgba(255,255,255,0.9)",
                  textShadow: "0 2px 10px rgba(0,0,0,0.3)",
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  letterSpacing: "0.3em",
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                Your dream awaits
              </motion.p>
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
