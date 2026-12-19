import Approach from "@/components/Approach";
import EnquiryProvider from "@/components/EnquiryProvider";
import EnquirySection from "@/components/EnquirySection";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import WhoWeHelp from "@/components/WhoWeHelp";

export default function HomePage() {
  return (
    <EnquiryProvider>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Services />
        <Approach />
        <WhoWeHelp />
        <FaqSection />
        <EnquirySection />
      </main>
      <Footer />
    </EnquiryProvider>
  );
}
