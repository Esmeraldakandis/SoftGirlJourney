import { useState, useEffect } from "react";
import { Heart, MessageCircle, X, Mail, Send } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";

export function FloatingCTA() {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 right-5 z-50 flex flex-col items-end gap-2" data-testid="floating-cta">
      {/* Expanded menu */}
      {open && (
        <div className="flex flex-col items-end gap-2 animate-in slide-in-from-bottom-4 fade-in duration-200">
          {/* WhatsApp */}
          <a
            href="https://wa.me/1XXXXXXXXXX?text=Hi%20Esmeralda%2C%20I%27d%20love%20to%20plan%20a%20trip!"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2.5 rounded-full shadow-lg transition-all hover:scale-105 text-sm font-medium"
            data-testid="cta-whatsapp"
          >
            <SiWhatsapp size={16} />
            WhatsApp
          </a>

          {/* Email */}
          <a
            href="mailto:esmeralakandis@soft-girl-living.com?subject=I%20want%20to%20plan%20a%20trip!"
            className="flex items-center gap-2 bg-white dark:bg-zinc-800 text-foreground px-4 py-2.5 rounded-full shadow-lg border border-border transition-all hover:scale-105 hover:border-primary text-sm font-medium"
            data-testid="cta-email"
          >
            <Mail className="w-4 h-4 text-primary" />
            Email Us
          </a>

          {/* Contact Page */}
          <Link href="/contact">
            <span
              className="flex items-center gap-2 bg-white dark:bg-zinc-800 text-foreground px-4 py-2.5 rounded-full shadow-lg border border-border transition-all hover:scale-105 hover:border-primary text-sm font-medium cursor-pointer"
              data-testid="cta-contact-page"
              onClick={() => setOpen(false)}
            >
              <Send className="w-4 h-4 text-primary" />
              Send a Message
            </span>
          </Link>

          {/* Meet Yul */}
          <button
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-rose-400 text-white px-4 py-2.5 rounded-full shadow-lg transition-all hover:scale-105 text-sm font-medium"
            onClick={() => {
              setOpen(false);
              // scroll to chat widget
              const chatEl = document.querySelector('[data-testid="survey-chat-widget"]') as HTMLElement | null;
              if (chatEl) chatEl.scrollIntoView({ behavior: "smooth" });
            }}
            data-testid="cta-meet-yul"
          >
            <Heart className="w-4 h-4" />
            Chat with Yul
          </button>
        </div>
      )}

      {/* Main toggle button */}
      <button
        onClick={() => setOpen(o => !o)}
        className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 ${
          open
            ? "bg-zinc-800 dark:bg-zinc-200 rotate-90 scale-95"
            : "bg-gradient-to-br from-primary to-rose-400 hover:scale-110 animate-bounce"
        }`}
        aria-label={open ? "Close contact menu" : "Contact us"}
        data-testid="button-floating-cta-toggle"
        style={{ animationDuration: "2s" }}
      >
        {open ? (
          <X className="w-6 h-6 text-white dark:text-zinc-900" />
        ) : (
          <MessageCircle className="w-6 h-6 text-white" />
        )}
      </button>
    </div>
  );
}
