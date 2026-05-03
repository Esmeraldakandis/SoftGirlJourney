import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Phone, MapPin, Send, Heart, Instagram, Clock, CheckCircle } from "lucide-react";
import { SiFacebook, SiInstagram } from "react-icons/si";
import { SurveyChat } from "@/components/SurveyChat";
import { useToast } from "@/hooks/use-toast";

export default function Contact() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", destination: "", budget: "", travelDates: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Contact Us — Let's Plan Your Dream Trip | Soft Girl Travels";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      (meta as HTMLMetaElement).name = "description";
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "Get in touch with Soft Girl Travels. Whether you're ready to book or just dreaming, Esmeralda is here to help plan your perfect getaway.");
    // Track affiliate source from URL param
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) sessionStorage.setItem("sgt_ref", ref);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || (!form.email && !form.phone)) {
      toast({ title: "Missing fields", description: "Please fill in your name and at least an email or phone.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const sourceTag = sessionStorage.getItem("sgt_ref") || undefined;
      // Send to Lead Pool
      await fetch("/api/create-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email || undefined,
          phone: form.phone || undefined,
          destination: form.destination || undefined,
          budget: form.budget || undefined,
          travelDates: form.travelDates || undefined,
          message: form.message || undefined,
          source: "website",
          sourceTag,
        }),
      });
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", subject: "", destination: "", budget: "", travelDates: "", message: "" });
    } catch {
      toast({ title: "Couldn't send message", description: "Please email us directly at esmeralakandis@soft-girl-living.com", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative py-24 overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-background dark:from-pink-950/20 dark:via-rose-950/10">
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <Heart
              key={i}
              className="absolute text-pink-200 dark:text-pink-800 opacity-40 animate-pulse"
              style={{
                width: 16 + i * 8,
                height: 16 + i * 8,
                left: `${8 + i * 11}%`,
                top: `${10 + (i % 3) * 30}%`,
                animationDelay: `${i * 0.4}s`,
              }}
            />
          ))}
        </div>
        <div className="relative container mx-auto px-4 text-center max-w-2xl">
          <span className="inline-block bg-primary/10 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
            Let's Chat
          </span>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Say hello to your{" "}
            <span className="text-primary italic">dream trip</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Whether you're ready to book or just daydreaming — Esmeralda would love to hear from you.
          </p>
        </div>
      </section>

      {/* Contact grid */}
      <section className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="grid lg:grid-cols-5 gap-10">

          {/* Left — info cards */}
          <div className="lg:col-span-2 space-y-5">
            <Card data-testid="card-contact-email">
              <CardContent className="pt-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm mb-0.5">Email</p>
                  <a href="mailto:esmeralakandis@soft-girl-living.com" className="text-sm text-muted-foreground hover:text-primary transition-colors break-all" data-testid="link-email">
                    esmeralakandis@soft-girl-living.com
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-contact-response-time">
              <CardContent className="pt-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm mb-0.5">Response Time</p>
                  <p className="text-sm text-muted-foreground">Usually within 24 hours — often much sooner!</p>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-contact-socials">
              <CardContent className="pt-5">
                <p className="font-semibold text-sm mb-3">Follow the journey</p>
                <div className="flex gap-3">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white hover:scale-110 transition-transform"
                    data-testid="link-instagram"
                  >
                    <SiInstagram size={16} />
                  </a>
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white hover:scale-110 transition-transform"
                    data-testid="link-facebook"
                  >
                    <SiFacebook size={16} />
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/10 to-rose-100 dark:from-primary/20 dark:to-rose-950/30 border-primary/20" data-testid="card-contact-cta">
              <CardContent className="pt-5">
                <Heart className="w-6 h-6 text-primary mb-2" />
                <p className="font-semibold text-sm mb-1">Ready to escape?</p>
                <p className="text-xs text-muted-foreground mb-3">
                  Book a free 15-min discovery call and let's map out your dream adventure together.
                </p>
                <a href="mailto:esmeralakandis@soft-girl-living.com?subject=Discovery Call Request" data-testid="link-discovery-call">
                  <Button size="sm" className="w-full" variant="default">
                    Request a Call
                  </Button>
                </a>
              </CardContent>
            </Card>
          </div>

          {/* Right — form */}
          <div className="lg:col-span-3">
            <Card data-testid="card-contact-form">
              <CardContent className="pt-6">
                {submitted ? (
                  <div className="text-center py-12" data-testid="contact-success">
                    <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">Message sent!</h2>
                    <p className="text-muted-foreground mb-6">
                      Thanks for reaching out. Esmeralda will get back to you within 24 hours.
                    </p>
                    <Button variant="outline" onClick={() => setSubmitted(false)} data-testid="button-send-another">
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5" data-testid="form-contact">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="contact-name">Your name *</Label>
                        <Input
                          id="contact-name"
                          placeholder="Your full name"
                          value={form.name}
                          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          data-testid="input-contact-name"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="contact-email">Email address</Label>
                        <Input
                          id="contact-email"
                          type="email"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                          data-testid="input-contact-email"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="contact-phone">Phone number</Label>
                        <Input
                          id="contact-phone"
                          type="tel"
                          placeholder="+1 (555) 000-0000"
                          value={form.phone}
                          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                          data-testid="input-contact-phone"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="contact-destination">Dream destination</Label>
                        <Input
                          id="contact-destination"
                          placeholder="Aruba, Hawaii, Paris…"
                          value={form.destination}
                          onChange={e => setForm(f => ({ ...f, destination: e.target.value }))}
                          data-testid="input-contact-destination"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="contact-budget">Rough budget</Label>
                        <Input
                          id="contact-budget"
                          placeholder="$2,000 – $5,000"
                          value={form.budget}
                          onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
                          data-testid="input-contact-budget"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="contact-dates">Travel dates / timeframe</Label>
                        <Input
                          id="contact-dates"
                          placeholder="July 2025, Summer 2025…"
                          value={form.travelDates}
                          onChange={e => setForm(f => ({ ...f, travelDates: e.target.value }))}
                          data-testid="input-contact-dates"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-message">Tell me about your dream trip</Label>
                      <Textarea
                        id="contact-message"
                        placeholder="Who's coming, what vibe are you going for, any special occasions? The more you share, the better I can plan!"
                        rows={5}
                        value={form.message}
                        onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                        data-testid="input-contact-message"
                      />
                    </div>

                    <p className="text-xs text-muted-foreground">* Name + email or phone required</p>

                    <Button type="submit" className="w-full" disabled={loading} data-testid="button-contact-submit">
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          Sending…
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Send className="w-4 h-4" />
                          Send My Trip Inquiry
                        </span>
                      )}
                    </Button>

                    <p className="text-xs text-center text-muted-foreground">
                      Or email directly:{" "}
                      <a href="mailto:esmeralakandis@soft-girl-living.com" className="text-primary hover:underline" data-testid="link-email-fallback">
                        esmeralakandis@soft-girl-living.com
                      </a>
                    </p>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
      <SurveyChat />
    </div>
  );
}
