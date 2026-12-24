import { Navbar } from "@/components/navbar";
import { Studio } from "@/components/studio";
import { Features, HowItWorks, Platforms, Faq, GENERAL_FAQS } from "@/components/sections";
import { Footer } from "@/components/footer";
import { JsonLd } from "@/components/structured-data";
import { faqJsonLd, howToJsonLd, webAppJsonLd, websiteJsonLd } from "@/lib/seo";

export default function Home() {
  return (
    <>
      <div className="ambient" aria-hidden="true">
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
      </div>
      <div className="grain" aria-hidden="true" />

      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={webAppJsonLd()} />
      <JsonLd data={faqJsonLd(GENERAL_FAQS)} />
      <JsonLd
        data={howToJsonLd({
          name: "How to download a video or audio file with MediaForge",
          steps: [
            { title: "Paste a link", body: "Copy a public page URL from a supported platform and paste it into the studio." },
            { title: "Pick a format", body: "Compare the real resolution, codecs, container and estimated size for every stream." },
            { title: "Save your file", body: "Watch progress in real time and download the finished file before it is deleted." },
          ],
        })}
      />

      <Navbar />
      <main id="main" className="flex-1">
        <Studio />
        <Platforms />
        <HowItWorks />
        <Features />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
