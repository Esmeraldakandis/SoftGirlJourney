import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useEffect } from "react";

export default function Privacy() {
  useEffect(() => {
    document.title = "Privacy Policy | Soft Girl Travels";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2" data-testid="heading-privacy">Privacy Policy</h1>
          <p className="text-muted-foreground mb-10">Last updated: January 1, 2025</p>

          <div className="prose prose-sm max-w-none space-y-8">
            <section>
              <h2 className="text-xl font-semibold mb-3">1. Information We Collect</h2>
              <p className="text-muted-foreground leading-relaxed">
                When you use Soft Girl Travels, we collect information you voluntarily provide, including your name, email address, phone number, travel preferences, and payment details when making a booking. We also automatically collect browsing data such as IP address, device type, pages visited, and time spent on our site via cookies and analytics tools.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. How We Use Your Information</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">We use the information we collect to:</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Process bookings and payments securely</li>
                <li>Communicate about your reservations and travel plans</li>
                <li>Send newsletters and promotional offers (only with your consent)</li>
                <li>Personalize your experience and improve our services</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. Payment Information</h2>
              <p className="text-muted-foreground leading-relaxed">
                All payment transactions are processed through Stripe, a PCI-DSS compliant payment processor. We do not store your full credit card number on our servers. Stripe's privacy policy governs the handling of your payment data.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. Sharing Your Information</h2>
              <p className="text-muted-foreground leading-relaxed">
                We do not sell, rent, or trade your personal information to third parties. We may share your information with trusted service providers who assist in operating our website (hosting, email, payments) under strict confidentiality agreements. We may also disclose information if required by law.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. Cookies</h2>
              <p className="text-muted-foreground leading-relaxed">
                We use cookies to enhance your browsing experience, remember your preferences, and analyze site traffic. You can control cookies through your browser settings. Disabling cookies may affect some features of our site.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. Data Retention</h2>
              <p className="text-muted-foreground leading-relaxed">
                We retain your personal information for as long as necessary to provide our services and comply with legal obligations. Booking records are kept for a minimum of 7 years for tax and accounting purposes. You may request deletion of your account at any time.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Your Rights</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">Depending on your location, you may have the right to:</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Access the personal data we hold about you</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your data ("right to be forgotten")</li>
                <li>Opt out of marketing communications at any time</li>
                <li>Data portability (receive your data in a machine-readable format)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">8. Security</h2>
              <p className="text-muted-foreground leading-relaxed">
                We implement industry-standard security measures including SSL/TLS encryption, secure servers, and access controls to protect your information. However, no method of transmission over the internet is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">9. Children's Privacy</h2>
              <p className="text-muted-foreground leading-relaxed">
                Our services are not directed to children under 13. We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact us immediately.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">10. Contact Us</h2>
              <p className="text-muted-foreground leading-relaxed">
                For privacy-related questions or to exercise your rights, contact us at:
              </p>
              <div className="mt-3 p-4 bg-card border border-border rounded-lg">
                <p className="font-semibold">Soft Girl Travels</p>
                <p className="text-muted-foreground text-sm">Esmeralda Kandis</p>
                <p className="text-muted-foreground text-sm">esmeralakandis@soft-girl-living.com</p>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
