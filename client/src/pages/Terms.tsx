import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SurveyChat } from "@/components/SurveyChat";
import { Link } from "wouter";
import { FileText, Mail, CreditCard, Calendar, Plane, AlertTriangle, Scale, Sparkles, Shield } from "lucide-react";

const LAST_UPDATED = "May 6, 2026";

const sections = [
  {
    icon: FileText,
    title: "1. Acceptance of Terms",
    content: "By accessing or using the Soft Girl Travels website and booking any of our services, you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.",
  },
  {
    icon: Sparkles,
    title: "2. Our Services",
    content: "Soft Girl Travels provides boutique travel planning and booking services, including curated tour packages, custom itinerary design, and travel consultation. We act as an agent between travelers and travel suppliers (hotels, airlines, tour operators).",
  },
  {
    icon: CreditCard,
    title: "3. Booking & Payment",
    bullets: [
      "All bookings are subject to availability and confirmed upon receipt of payment",
      "Prices are listed in USD and may change until booking is confirmed",
      "A deposit or full payment may be required at the time of booking depending on the package",
      "Payments are processed securely via Stripe — we never store card details",
      "Price adjustments will not be made after a booking is confirmed",
    ],
  },
  {
    icon: Calendar,
    title: "4. Cancellation & Refund Policy",
    bullets: [
      "60+ days before departure: Full refund minus a $150 processing fee",
      "30–59 days before departure: 50% refund of total booking value",
      "15–29 days before departure: 25% refund of total booking value",
      "Less than 14 days: No refund — travel insurance is strongly recommended",
      "Cancellations must be submitted in writing to esmeralakandis@soft-girl-living.com",
    ],
    note: "Date or destination changes are subject to availability and a $75 change fee. Changes within 30 days of departure may not be possible and may be treated as cancellations.",
  },
  {
    icon: AlertTriangle,
    title: "5. Travel Insurance",
    content: "We strongly recommend purchasing comprehensive travel insurance for all trips. Soft Girl Travels is not responsible for losses from cancellations, delays, medical emergencies, or force majeure events. Please review your policy coverage before departure.",
  },
  {
    icon: Plane,
    title: "6. Passports, Visas & Documentation",
    content: "It is the traveler's sole responsibility to ensure valid passports, necessary visas, and required health documentation for all destinations. Soft Girl Travels is not liable for disruptions caused by documentation issues. Check entry requirements well in advance.",
  },
  {
    icon: Scale,
    title: "7. Limitation of Liability",
    content: "Soft Girl Travels acts as an agent for travel suppliers and is not responsible for their acts, errors, or defaults. Our total liability to you for any claim shall not exceed the total amount paid for the relevant booking.",
  },
  {
    icon: Shield,
    title: "8. AI Chat (Yul)",
    content: "Our AI assistant \"Yul\" provides general travel information and lead qualification. Yul's responses are not binding travel advice or guarantees of availability or pricing. Always confirm details with a human agent before making any booking decisions.",
  },
  {
    icon: FileText,
    title: "9. Intellectual Property",
    content: "All content on this website — including text, images, logos, and AI-generated content — is owned by Soft Girl Travels and may not be reproduced without written permission. Unauthorized use may result in legal action.",
  },
  {
    icon: Scale,
    title: "10. Governing Law & Changes",
    content: "These Terms are governed by the laws of the United States. Any disputes shall be resolved in the courts of applicable jurisdiction. We reserve the right to modify these Terms at any time. Continued use of our services after changes constitutes acceptance of the revised terms.",
  },
];

export default function Terms() {
  useEffect(() => {
    document.title = "Terms of Service | Soft Girl Travels";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      (meta as HTMLMetaElement).name = "description";
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "Soft Girl Travels Terms of Service — booking policies, payment terms, cancellations, and conditions of use.");
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16">
        {/* Hero */}
        <section className="bg-gradient-to-br from-pink-50 via-rose-50 to-background py-16 px-4">
          <div className="container mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-5">
              <FileText className="w-4 h-4" />
              Terms of Service
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-terms">
              Our Terms of Service
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Please read these terms carefully before booking. They explain your rights, our responsibilities, and how we work together to make your trip amazing.
            </p>
            <p className="text-sm text-muted-foreground mt-4">Last updated: {LAST_UPDATED}</p>
          </div>
        </section>

        {/* Cancellation highlight */}
        <section className="py-6 px-4 bg-amber-50 border-y border-amber-200">
          <div className="container mx-auto max-w-3xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800 leading-relaxed">
                <strong>Important:</strong> We strongly recommend purchasing travel insurance for all trips. Cancellations within 14 days of departure are non-refundable. See Section 4 for full cancellation policy.
              </p>
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-3xl">
            <div className="space-y-10">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <div key={section.title} data-testid={`section-${section.title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <h2 className="text-lg font-bold">{section.title}</h2>
                    </div>
                    {"bullets" in section && section.bullets ? (
                      <div className="ml-13 pl-13">
                        <ul className="space-y-2 ml-13">
                          {section.bullets.map((b, i) => (
                            <li key={i} className="flex gap-3">
                              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                              <p className="text-sm text-muted-foreground leading-relaxed">{b}</p>
                            </li>
                          ))}
                        </ul>
                        {"note" in section && section.note && (
                          <div className="mt-3 ml-4 pl-3 border-l-2 border-primary/20">
                            <p className="text-sm text-muted-foreground italic">{section.note}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground leading-relaxed ml-13">{"content" in section ? section.content : ""}</p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Contact */}
            <div className="mt-16 bg-card border border-border rounded-2xl p-8 text-center">
              <Mail className="w-10 h-10 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Questions About These Terms?</h3>
              <p className="text-muted-foreground text-sm mb-5 max-w-md mx-auto">
                We're always happy to clarify anything. Reach out and we'll respond promptly.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="mailto:esmeralakandis@soft-girl-living.com"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-primary/90 transition-colors"
                  data-testid="link-email-terms"
                >
                  <Mail className="w-4 h-4" />
                  esmeralakandis@soft-girl-living.com
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 border border-border px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-muted transition-colors"
                  data-testid="link-contact-page-terms"
                >
                  Contact Page
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
