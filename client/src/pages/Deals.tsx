import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DealsSection } from "@/components/DealsSection";
import { SurveyChat } from "@/components/SurveyChat";

export default function Deals() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-16">
        <DealsSection />
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
