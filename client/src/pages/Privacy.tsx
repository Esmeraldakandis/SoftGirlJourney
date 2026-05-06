import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SurveyChat } from "@/components/SurveyChat";
import { Link } from "wouter";
import { Shield, Heart, Mail, Lock, Eye, FileText, Users, Globe } from "lucide-react";

const LAST_UPDATED = "May 6, 2026";

const sections = [
  {
    icon: Eye,
    title: "Information We Collect",
    content: [
      "**Personal information you provide:** When you fill out our contact form, chat with Yul, or make a booking, you may provide your name, email address, phone number, travel preferences, and payment details.",
      "**Automatically collected data:** We collect standard web analytics data including IP address, browser type, pages visited, and time spent on our site. This helps us improve your experience.",
      "**Booking and payment data:** When you book a tour or service, we collect the information needed to process your reservation. Payment card details are handled securely by Stripe and are never stored on our servers.",
      "**Chat and survey data:** Conversations with Yul (our AI travel concierge) and any survey responses you submit are stored to help us provide personalized travel recommendations.",
    ],
  },
  {
    icon: Users,
    title: "How We Use Your Information",
    content: [
      "**Booking and service delivery:** To process reservations, send confirmation emails, and coordinate your travel arrangements.",
      "**Personalization:** To tailor travel recommendations, deals, and content to your interests and preferences.",
      "**Communication:** To respond to your inquiries, send booking updates, and share relevant travel deals and inspiration (only if you opt in).",
      "**Improving our platform:** To analyze how our website and AI tools are used so we can make them better for everyone.",
      "**Legal compliance:** To meet our obligations under applicable laws and protect against fraud.",
    ],
  },
  {
    icon: Lock,
    title: "Data Security",
    content: [
      "We take the security of your personal information seriously. We use industry-standard encryption (TLS/HTTPS) to protect data in transit.",
      "Payment processing is handled exclusively by Stripe, which is PCI DSS Level 1 certified — the highest level of payment security certification.",
      "We limit access to your personal information to employees and contractors who need it to perform their job functions.",
      "While we take every reasonable precaution, no method of transmission over the internet is 100% secure. If you have concerns, please contact us directly.",
    ],
  },
  {
    icon: Globe,
    title: "Sharing Your Information",
    content: [
      "**We do not sell your personal data.** Your information is not sold to third parties for advertising or marketing purposes.",
      "**Service providers:** We share information with trusted partners who help us operate our business — including Stripe (payments), Brevo (email communications), and OpenAI (AI features). These providers are contractually obligated to protect your data.",
      "**Travel suppliers:** When you book a tour or travel package, we share relevant booking details with the supplier (hotel, airline, tour operator) to fulfill your reservation.",
      "**Legal requirements:** We may disclose your information if required by law, court order, or to protect the rights and safety of Soft Girl Travels and its users.",
    ],
  },
  {
    icon: FileText,
    title: "Your Rights & Choices",
    content: [
      "**Access and correction:** You have the right to request access to the personal information we hold about you and to correct any inaccuracies.",
      "**Deletion:** You may request that we delete your personal data, subject to certain legal exceptions (for example, where we are required to retain records).",
      "**Marketing opt-out:** You can unsubscribe from our marketing emails at any time by clicking the unsubscribe link in any email we send.",
      "**California residents (CCPA):** If you are a California resident, you have additional rights regarding your personal information. Please contact us to exercise these rights.",
      "To exercise any of these rights, please email us at esmeralakandis@soft-girl-living.com.",
    ],
  },
  {
    icon: Heart,
    title: "Cookies & Tracking",
    content: [
      "We use essential cookies to keep you logged in and make our website function correctly.",
      "We use analytics cookies to understand how visitors use our site. You can opt out of analytics cookies by adjusting your browser settings.",
      "We do not use advertising or tracking cookies for third-party ad networks.",
      "Your session preferences (like whether you've seen our welcome message) are stored in your browser's session storage and are automatically cleared when you close your browser.",
    ],
  },
];

function renderContent(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="text-foreground font-semibold">{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export default function Privacy() {
  useEffect(() => {
    document.title = "Privacy Policy | Soft Girl Travels";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      (meta as HTMLMetaElement).name = "description";
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "Read the Soft Girl Travels privacy policy. Learn how we collect, use, and protect your personal information.");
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
              <Shield className="w-4 h-4" />
              Privacy Policy
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-privacy">
              Your Privacy Matters to Us
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              At Soft Girl Travels, we believe great adventures start with trust. Here's exactly how we collect, use, and protect your personal information.
            </p>
            <p className="text-sm text-muted-foreground mt-4">Last updated: {LAST_UPDATED}</p>
          </div>
        </section>

        {/* Content */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-3xl">
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 mb-12">
              <p className="text-sm leading-relaxed text-foreground">
                This Privacy Policy applies to Soft Girl Travels ("we," "us," or "our") and describes how we handle personal information collected through our website, booking platform, AI chat, and related services. By using our services, you agree to the practices described in this policy. Questions? Email{" "}
                <a href="mailto:esmeralakandis@soft-girl-living.com" className="text-primary font-medium hover:underline">
                  esmeralakandis@soft-girl-living.com
                </a>.
              </p>
            </div>

            <div className="space-y-12">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <div key={section.title} data-testid={`section-${section.title.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}>
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <h2 className="text-xl font-bold">{section.title}</h2>
                    </div>
                    <ul className="space-y-3">
                      {section.content.map((item, i) => (
                        <li key={i} className="flex gap-3">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                          <p className="text-sm text-muted-foreground leading-relaxed">{renderContent(item)}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Data Retention */}
            <div className="mt-12 p-6 bg-card border border-border rounded-2xl">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                Data Retention &amp; Children's Privacy
              </h2>
              <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                <p>We retain your data as long as necessary to provide services and meet legal obligations. Booking records are kept for 7 years. You may request deletion at any time by emailing us.</p>
                <p>Our services are not directed to children under 13. If you believe we have collected data from a child, please contact us immediately and we will promptly delete it.</p>
                <p>We may update this Privacy Policy periodically. Continued use after changes constitutes acceptance. We will notify you of significant changes via email or a notice on our site.</p>
              </div>
            </div>

            {/* Contact */}
            <div className="mt-10 bg-card border border-border rounded-2xl p-8 text-center">
              <Mail className="w-10 h-10 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Questions About Your Privacy?</h3>
              <p className="text-muted-foreground text-sm mb-5 max-w-md mx-auto">
                We're here to help. Reach out anytime and we'll respond within 48 hours.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="mailto:esmeralakandis@soft-girl-living.com"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-primary/90 transition-colors"
                  data-testid="link-contact-email"
                >
                  <Mail className="w-4 h-4" />
                  Email Us
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 border border-border px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-muted transition-colors"
                  data-testid="link-contact-page"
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
