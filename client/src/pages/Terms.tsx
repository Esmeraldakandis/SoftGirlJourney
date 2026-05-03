import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";

export default function Terms() {
  useEffect(() => {
    document.title = "Terms of Service | Soft Girl Travels";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); (meta as HTMLMetaElement).name = "description"; document.head.appendChild(meta); }
    meta.setAttribute("content", "Soft Girl Travels Terms of Service — booking policies, payment terms, cancellations, and conditions of use.");
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
        <div className="mb-10">
          <h1 className="text-4xl font-bold mb-3" data-testid="heading-terms">Terms of Service</h1>
          <p className="text-muted-foreground text-sm">Last updated: May 2026</p>
        </div>

        <div className="space-y-8 text-foreground">
          <section>
            <h2 className="text-xl font-semibold mb-3">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              By accessing or using the Soft Girl Travels website and booking any of our services, you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">2. Our Services</h2>
            <p className="text-muted-foreground leading-relaxed">
              Soft Girl Travels provides boutique travel planning and booking services, including curated tour packages, custom itinerary design, and travel consultation. We act as an agent between travelers and travel suppliers (hotels, airlines, tour operators).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">3. Booking &amp; Payment</h2>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>All bookings are subject to availability and confirmed upon receipt of payment</li>
              <li>Prices are listed in USD and may change until booking is confirmed</li>
              <li>A deposit or full payment may be required at the time of booking depending on the package</li>
              <li>Payments are processed securely via Stripe — we never store card details</li>
              <li>Price adjustments will not be made after a booking is confirmed</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4. Cancellation &amp; Refund Policy</h2>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li><strong>60+ days before departure:</strong> Full refund minus a $150 processing fee</li>
              <li><strong>30–59 days before departure:</strong> 50% refund of total booking value</li>
              <li><strong>15–29 days before departure:</strong> 25% refund of total booking value</li>
              <li><strong>Less than 14 days:</strong> No refund — travel insurance is strongly recommended</li>
              <li>Cancellations must be submitted in writing to <a href="mailto:esmeralakandis@soft-girl-living.com" className="text-primary hover:underline">esmeralakandis@soft-girl-living.com</a></li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5. Changes to Bookings</h2>
            <p className="text-muted-foreground leading-relaxed">
              Date or destination changes are subject to availability and a $75 change fee. Changes within 30 days of departure may not be possible and may be treated as cancellations.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">6. Travel Insurance</h2>
            <p className="text-muted-foreground leading-relaxed">
              We <strong>strongly recommend</strong> purchasing comprehensive travel insurance for all trips. Soft Girl Travels is not responsible for losses from cancellations, delays, medical emergencies, or force majeure events.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">7. Passports, Visas &amp; Documentation</h2>
            <p className="text-muted-foreground leading-relaxed">
              It is the traveler's sole responsibility to ensure valid passports, necessary visas, and required health documentation. Soft Girl Travels is not liable for disruptions caused by documentation issues.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">8. Limitation of Liability</h2>
            <p className="text-muted-foreground leading-relaxed">
              Soft Girl Travels acts as an agent for travel suppliers and is not responsible for their acts, errors, or defaults. Our total liability shall not exceed the total amount paid for the relevant booking.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">9. Intellectual Property</h2>
            <p className="text-muted-foreground leading-relaxed">
              All content on this website — including text, images, logos, and AI-generated content — is owned by Soft Girl Travels and may not be reproduced without written permission.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">10. AI Chat (Yul)</h2>
            <p className="text-muted-foreground leading-relaxed">
              Our AI assistant "Yul" provides general travel information and lead qualification. Yul's responses are not binding travel advice or guarantees of availability or pricing. Always confirm details with a human agent before booking.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">11. Governing Law</h2>
            <p className="text-muted-foreground leading-relaxed">
              These Terms are governed by the laws of the United States. Any disputes shall be resolved in the courts of applicable jurisdiction.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">12. Changes to These Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              We reserve the right to modify these Terms at any time. Continued use of our services after changes constitutes acceptance of the revised terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">13. Contact</h2>
            <p className="text-muted-foreground leading-relaxed">
              <strong>Soft Girl Travels</strong><br />
              Email: <a href="mailto:esmeralakandis@soft-girl-living.com" className="text-primary hover:underline">esmeralakandis@soft-girl-living.com</a><br />
              Or visit our <Link href="/contact" className="text-primary hover:underline">Contact Page</Link>.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
