import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { TrustStrip } from "@/components/TrustStrip";
import { ToursSection } from "@/components/ToursSection";
import { ServicesSection } from "@/components/ServicesSection";
import { HowItWorks } from "@/components/HowItWorks";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { MuseumGallery } from "@/components/MuseumGallery";
import { GallerySection } from "@/components/GallerySection";
import { FeaturedBlogPosts } from "@/components/FeaturedBlogPosts";
import { NewsletterSection } from "@/components/NewsletterSection";
import { FAQSection } from "@/components/FAQSection";
import { Footer } from "@/components/Footer";
import { SurveyChat } from "@/components/SurveyChat";
export default function Home() {
  useEffect(() => {
    document.title = "Soft Girl Travels — Curated Luxury Travel for Dreamers";
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute("content", "Soft Girl Travels curates dreamy, personalized travel experiences — beaches, city escapes, and hidden gems designed around your vibe and wanderlust. Book your custom trip today.");
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = "Soft Girl Travels curates dreamy, personalized travel experiences — beaches, city escapes, and hidden gems designed around your vibe and wanderlust. Book your custom trip today.";
      document.head.appendChild(meta);
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <TrustStrip />
        <ToursSection />
        <ServicesSection />
        <HowItWorks />
        <MuseumGallery />
        <TestimonialsSection />
        <GallerySection />
        <FeaturedBlogPosts />
        <NewsletterSection />
        <FAQSection />
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
