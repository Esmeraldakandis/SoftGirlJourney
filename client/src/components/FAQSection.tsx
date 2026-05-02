import { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

const faqs = [
  {
    q: "How does the trip planning process work?",
    a: "It starts with a conversation — either through our AI chat with Yul or directly with Esmeralda. We'll learn about your dream destination, travel style, budget, and dates. Then we curate a custom itinerary with everything handled: flights, hotels, activities, transfers, and more.",
  },
  {
    q: "Do I have to pay upfront?",
    a: "We work with a flexible deposit system. Typically a 20-30% deposit secures your booking, with the balance due 60 days before travel. Payment plans can be arranged for custom trips — just ask!",
  },
  {
    q: "What if I want to travel solo?",
    a: "Solo travel is one of our specialties! We know exactly how to make solo trips feel safe, beautiful, and memorable — especially for women. We'll recommend the right destinations, accommodations, and tour styles that work best for solo adventurers.",
  },
  {
    q: "Can I book a trip even if I don't know exactly where I want to go?",
    a: "Absolutely — that's what Yul is for! Tell us your vibe, budget, and how many days you have. We'll suggest 2-3 perfect destinations and let you choose. Discovery is part of the fun.",
  },
  {
    q: "Do you only plan trips to the destinations listed on your site?",
    a: "Not at all! Our listed packages are just our most popular options. We can plan custom trips to virtually anywhere in the world. Have a dream destination in mind? Let's make it happen.",
  },
  {
    q: "What's included in a typical package?",
    a: "It depends on the package, but most include flights, accommodation, airport transfers, and curated activity recommendations. Some include guided tours, travel insurance assistance, and 24/7 support during your trip.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-20 bg-background" id="faq">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            <HelpCircle className="w-4 h-4" />
            Got Questions?
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground">
            Everything you need to know before booking your dream trip.
          </p>
        </div>

        <div className="space-y-3" data-testid="faq-list">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className={`border rounded-xl overflow-hidden transition-all duration-200 ${
                  isOpen ? "border-primary/30 bg-primary/5" : "border-border bg-card"
                }`}
                data-testid={`faq-item-${i}`}
              >
                <button
                  className="w-full flex items-center justify-between gap-4 p-5 text-left"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  data-testid={`faq-toggle-${i}`}
                >
                  <span className="font-semibold text-sm md:text-base leading-snug">{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-primary shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5" data-testid={`faq-answer-${i}`}>
                    <p className="text-muted-foreground text-sm leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <p className="text-muted-foreground text-sm">
            Still have questions?{" "}
            <a href="/contact" className="text-primary hover:underline font-medium" data-testid="link-faq-contact">
              Reach out to Esmeralda
            </a>
            {" "}or{" "}
            <button
              className="text-primary hover:underline font-medium"
              onClick={() => {
                const chatEl = document.querySelector('[data-testid="survey-chat-widget"]') as HTMLElement | null;
                if (chatEl) chatEl.scrollIntoView({ behavior: "smooth" });
              }}
              data-testid="button-faq-chat-yul"
            >
              chat with Yul
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
