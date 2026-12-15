import Navbar from "../../components/layout/Navbar/Navbar";
import Hero from "../../components/landing/Hero/Hero";
import Features from "../../components/landing/Features/Features";
import FAQ from "../../components/landing/FAQ/FAQ";
import Footer from "../../components/layout/Footer/Footer";
import { FaqSchema } from "../../components/seo/StructuredData";

function Landing() {
  return (
    <>
      {/* Design adaptation of unslop by Damir Sokolovsky (@heydamir), CC BY 4.0. */}
      <FaqSchema />
      <Navbar />
      <Hero />
      <Features />
      <FAQ />
      <Footer variant="public" />
    </>
  );
}

export default Landing;