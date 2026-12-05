import { About } from "@/components/site/About";
import { Approach } from "@/components/site/Approach";
import { CobaltStrip } from "@/components/site/CobaltStrip";
import { Contact } from "@/components/site/Contact";
import { Experience } from "@/components/site/Experience";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { Skills } from "@/components/site/Skills";
import { TopBar } from "@/components/site/TopBar";
import { Work } from "@/components/site/Work";
import { RevealObserver } from "@/components/ui/RevealObserver";

/** Homepage in the order from spec v5.1 section B. */
export default function Home() {
  return (
    <>
      <TopBar />
      <main id="main" className="pt-(--topbar-height)">
        <Hero />
        <About />
        <Work />
        <Skills />
        <Approach />
        <Experience />
        <CobaltStrip />
        <Contact />
      </main>
      <Footer />
      <RevealObserver />
    </>
  );
}
