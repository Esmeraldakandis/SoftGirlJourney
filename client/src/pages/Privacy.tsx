import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";

export default function Privacy() {
  useEffect(() => {
    document.title = "Privacy Policy | Soft Girl Travels";
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", "Soft Girl Travels Privacy Policy — how we collect, use, and protect your personal information.");
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
        <div className="mb-10">
          <h1 className="text-4xl font-bold mb-3" data-testid="heading-privacy">Privacy Policy</h1>
          <p className="text-muted-foreground text-sm">Last updated: May 2026</p>
        </div>

        <div className="space-y-8 text-foreground">
          <section>
            <h2 className="text-xl font-semibold mb-3">1. Who We Are</h2>
            <p className="text-muted-foreground leading-relaxed">
              Soft Girl Travels is a boutique travel agency operated by Esmeralda Kandis. Questions about this policy can be sent to{" "}
              <a href="mailto:esmeralakandis@soft-girl-living.com" className="text-primary hover:underline">esmeralakandis@soft-girl-living.com</a>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">2. What Information We Collect</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">We collect information you provide directly to us:</p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Name, email address, and phone number when you book or contact us</li>
              <li>Travel preferences and budget ranges shared in our AI chat (Yul)</li>
              <li>Payment information — processed securely via Stripe (we never store card numbers)</li>
              <li>Newsletter subscription data</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>To process tour bookings and send confirmations</li>
              <li>To personalize your travel recommendations and itineraries</li>
              <li>To send newsletters (only if you opted in)</li>
              <li>To respond to your inquiries and provide support</li>
              <li>To improve our website and AI recommendation system</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4. How We Share Your Information</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">We do not sell your personal information. We may share with:</p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li><strong>Service providers</strong> — Stripe (payments), Brevo (email), hosting services</li>
              <li><strong>Travel partners</strong> — hotels, airlines, and operators to fulfill your booking</li>
              <li><strong>Legal requirements</strong> — when required by law</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5. Cookies &amp; Tracking</h2>
            <p className="text-muted-foreground leading-relaxed">
              We use essential cookies to maintain your session and preferences. Analytics cookies help us understand site usage. You can disable cookies in your browser settings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">6. Data Retention</h2>
            <p className="text-muted-foreground leading-relaxed">
              We retain your data as long as necessary to provide services and meet legal obligations. Booking records are kept for 7 years. You may request deletion at any time.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">7. Your Rights</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">You may have the right to:</p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Access the personal data we hold about you</li>
              <li>Request correction or deletion of your data</li>
              <li>Opt out of marketing communications at any time</li>
              <li>Receive your data in a portable format</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-3">
              Email <a href="mailto:esmeralakandis@soft-girl-living.com" className="text-primary hover:underline">esmeralakandis@soft-girl-living.com</a> to exercise any of these rights.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">8. Security</h2>
            <p className="text-muted-foreground leading-relaxed">
              We use SSL encryption, secure payment processing via Stripe, and access controls. No internet transmission is 100% secure, but we take all reasonable precautions.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">9. Children's Privacy</h2>
            <p className="text-muted-foreground leading-relaxed">
              Our services are not directed to children under 13. If you believe we have collected data from a child, please contact us immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">10. Changes to This Policy</h2>
            <p className="text-muted-foreground leading-relaxed">
              We may update this Privacy Policy periodically. Continued use after changes constitutes acceptance of the updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">11. Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              <strong>Soft Girl Travels</strong><br />
              Email:{" "}
              <a href="mailto:esmeralakandis@soft-girl-living.com" className="text-primary hover:underline">esmeralakandis@soft-girl-living.com</a><br />
              Or visit our{" "}
              <Link href="/contact" className="text-primary hover:underline">Contact Page</Link>.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
