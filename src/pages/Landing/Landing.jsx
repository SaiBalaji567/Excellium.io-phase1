import Navbar from "../../components/layout/Navbar/Navbar";
import Hero from "../../components/landing/Hero/Hero";
import Features from "../../components/landing/Features/Features";
import FAQ from "../../components/landing/FAQ/FAQ";
import Footer from "../../components/layout/Footer/Footer";

function Landing() {
  return (
    <>
      <Navbar />
      <Hero />
      <Features />
      <FAQ />
      <Footer variant="public" />
    </>
  );
}

export default Landing;