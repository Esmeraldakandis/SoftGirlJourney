import { useState } from "react";
import { Heart, MessageCircle, X, Mail, Send } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";
import { useChatContext } from "@/lib/chatContext";

const WHATSAPP_NUMBER = "14013654790";
const PHONE_NUMBER = "14013654790";
const EMAIL = "esmeralakandis@soft-girl-living.com";

const WHATSAPP_MSG = encodeURIComponent("Hi Esmeralda! I'd love to plan a trip with Soft Girl Travels 💕");
const SMS_BODY = encodeURIComponent("Hi Esmeralda! I found you through Soft Girl Travels and would love to plan a trip!");
const EMAIL_SUBJECT = encodeURIComponent("I want to plan a trip! 🌍");
const EMAIL_BODY = encodeURIComponent("Hi Esmeralda,\n\nI found Soft Girl Travels and I'd love to plan a trip!\n\nMy destination in mind: \nTravel dates: \nBudget: \n\nLooking forward to hearing from you!");

export function FloatingCTA() {
  const [open, setOpen] = useState(false);
  const { openChat } = useChatContext();

  const handleYul = () => {
    setOpen(false);
    openChat("I came from the contact menu and I'm ready to plan a trip!");
  };

  return (
    <div className="fixed bottom-6 right-5 z-40 flex flex-col items-end gap-2" data-testid="floating-cta">
      {/* Expanded menu */}
      {open && (
        <div className="flex flex-col items-end gap-2 animate-in slide-in-from-bottom-4 fade-in duration-200">

          {/* WhatsApp */}
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5a] text-white px-4 py-2.5 rounded-full shadow-lg transition-all hover:scale-105 text-sm font-semibold"
            data-testid="cta-whatsapp"
          >
            <SiWhatsapp size={16} />
            WhatsApp
          </a>

          {/* SMS / Text */}
          <a
            href={`sms:+${PHONE_NUMBER}?body=${SMS_BODY}`}
            className="flex items-center gap-2.5 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2.5 rounded-full shadow-lg transition-all hover:scale-105 text-sm font-semibold"
            data-testid="cta-sms"
          >
            <MessageCircle className="w-4 h-4" />
            Text Us
          </a>

          {/* Email */}
          <a
            href={`mailto:${EMAIL}?subject=${EMAIL_SUBJECT}&body=${EMAIL_BODY}`}
            className="flex items-center gap-2.5 bg-white dark:bg-zinc-800 text-foreground px-4 py-2.5 rounded-full shadow-lg border border-border transition-all hover:scale-105 hover:border-primary text-sm font-semibold"
            data-testid="cta-email"
          >
            <Mail className="w-4 h-4 text-primary" />
            Email Us
          </a>

          {/* Contact form */}
          <Link href="/contact" onClick={() => setOpen(false)}>
            <span
              className="flex items-center gap-2.5 bg-white dark:bg-zinc-800 text-foreground px-4 py-2.5 rounded-full shadow-lg border border-border transition-all hover:scale-105 hover:border-primary text-sm font-semibold cursor-pointer"
              data-testid="cta-contact-page"
            >
              <Send className="w-4 h-4 text-primary" />
              Send a Message
            </span>
          </Link>

          {/* Chat with Yul */}
          <button
            className="flex items-center gap-2.5 bg-gradient-to-r from-primary to-rose-400 hover:from-primary/90 text-white px-4 py-2.5 rounded-full shadow-lg transition-all hover:scale-105 text-sm font-semibold"
            onClick={handleYul}
            data-testid="cta-meet-yul"
          >
            <Heart className="w-4 h-4 fill-white" />
            Chat with Yul ✨
          </button>
        </div>
      )}

      {/* Main toggle button */}
      <button
        onClick={() => setOpen(o => !o)}
        className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 ${
          open
            ? "bg-zinc-800 dark:bg-zinc-200 scale-95"
            : "bg-gradient-to-br from-primary to-rose-400 hover:scale-110"
        }`}
        aria-label={open ? "Close contact menu" : "Contact us"}
        data-testid="button-floating-cta-toggle"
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
