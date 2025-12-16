import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ServicesSection } from "@/components/ServicesSection";
import { SurveyChat } from "@/components/SurveyChat";

export default function Services() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-16">
        <ServicesSection />
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
