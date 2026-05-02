import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useEffect } from "react";

export default function Terms() {
  useEffect(() => {
    document.title = "Terms of Service | Soft Girl Travels";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2" data-testid="heading-terms">Terms of Service</h1>
          <p className="text-muted-foreground mb-10">Last updated: January 1, 2025</p>

          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold mb-3">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                By accessing or using Soft Girl Travels ("we," "our," or "the Company"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. Services</h2>
              <p className="text-muted-foreground leading-relaxed">
                Soft Girl Travels is a travel agency that provides curated travel packages, itinerary planning, booking assistance, and travel consulting services. We act as an intermediary between you and travel service providers (airlines, hotels, tour operators, etc.).
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. Bookings & Payments</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">
                All bookings are subject to availability. Prices displayed are in USD and may change without notice until your booking is confirmed. By completing a booking, you:
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Confirm that all traveler information provided is accurate</li>
                <li>Agree to the cancellation and refund policy of the specific package</li>
                <li>Authorize the charge to your provided payment method</li>
                <li>Acknowledge that prices include our service fees</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. Cancellations & Refunds</h2>
              <p className="text-muted-foreground leading-relaxed">
                Cancellation policies vary by tour package and are displayed at the time of booking. Generally:
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground mt-3">
                <li>Cancellations 30+ days before departure: Full refund minus processing fee</li>
                <li>Cancellations 15–29 days before departure: 50% refund</li>
                <li>Cancellations within 14 days of departure: Non-refundable</li>
                <li>No-shows: Non-refundable</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-3">
                Refunds are processed within 5–10 business days to your original payment method.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. Travel Documents & Requirements</h2>
              <p className="text-muted-foreground leading-relaxed">
                You are solely responsible for ensuring you have valid travel documents (passport, visa, vaccinations) required for your destination. Soft Girl Travels is not liable for denied boarding or entry due to incomplete documentation.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. Travel Insurance</h2>
              <p className="text-muted-foreground leading-relaxed">
                We strongly recommend purchasing comprehensive travel insurance to cover trip cancellation, medical emergencies, baggage loss, and other unforeseen circumstances. Soft Girl Travels is not responsible for losses that travel insurance would cover.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Limitation of Liability</h2>
              <p className="text-muted-foreground leading-relaxed">
                Soft Girl Travels acts as an agent for third-party travel providers and is not liable for their acts, omissions, or negligence. Our total liability to you shall not exceed the amount paid for your specific booking. We are not liable for indirect, incidental, or consequential damages.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">8. Force Majeure</h2>
              <p className="text-muted-foreground leading-relaxed">
                We are not responsible for cancellations, delays, or changes caused by events beyond our reasonable control, including but not limited to natural disasters, pandemics, government restrictions, acts of war, or strikes.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">9. Intellectual Property</h2>
              <p className="text-muted-foreground leading-relaxed">
                All content on this website including text, graphics, logos, and images are the property of Soft Girl Travels and protected by copyright law. You may not reproduce or distribute content without written permission.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">10. Governing Law</h2>
              <p className="text-muted-foreground leading-relaxed">
                These Terms are governed by the laws of the United States. Any disputes shall be resolved through binding arbitration in accordance with the rules of the American Arbitration Association.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">11. Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                For questions about these Terms, contact us at:
              </p>
              <div className="mt-3 p-4 bg-card border border-border rounded-lg">
                <p className="font-semibold">Soft Girl Travels</p>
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
