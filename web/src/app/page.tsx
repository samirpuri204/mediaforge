import { Navbar } from "@/components/navbar";
import { Studio } from "@/components/studio";
import { Features, HowItWorks, Faq } from "@/components/sections";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <div className="ambient" aria-hidden="true">
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
      </div>
      <div className="grain" aria-hidden="true" />

      <Navbar />
      <main className="flex-1">
        <Studio />
        <Features />
        <HowItWorks />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
