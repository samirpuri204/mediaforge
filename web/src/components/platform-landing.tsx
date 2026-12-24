import { Navbar, type NavLink } from "./navbar";
import { Footer } from "./footer";
import { Faq } from "./sections";
import { JsonLd } from "./structured-data";
import { Studio, type HeroCopy } from "./studio";
import type { SampleLink } from "./url-bar";

export interface LandingPoint {
  title: string;
  body: string;
}

export interface PlatformLandingProps {
  name: string;
  navLinks: NavLink[];
  hero: HeroCopy;
  samples: SampleLink[];
  stepsEyebrow: string;
  stepsHeading: React.ReactNode;
  stepsIntro: string;
  steps: LandingPoint[];
  pointsEyebrow: string;
  pointsHeading: React.ReactNode;
  pointsIntro: string;
  points: LandingPoint[];
  faqs: { q: string; a: string }[];
  jsonLd: Record<string, unknown>[];
}

export function PlatformLanding(props: PlatformLandingProps) {
  const { navLinks, hero, samples, steps, points, faqs, jsonLd } = props;

  return (
    <>
      <div className="ambient" aria-hidden="true">
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
      </div>
      <div className="grain" aria-hidden="true" />

      {jsonLd.map((data, index) => (
        <JsonLd key={index} data={data} />
      ))}

      <Navbar links={navLinks} />
      <main id="main" className="flex-1">
        <Studio hero={hero} samples={samples} />

        <section id="details" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div>
              <p className="text-[0.84rem] font-semibold text-accent">{props.stepsEyebrow}</p>
              <h2 className="mt-2 text-balance font-serif text-[2.3rem] font-normal leading-[1] tracking-[-0.02em] sm:text-[3rem]">
                {props.stepsHeading}
              </h2>
              <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted">{props.stepsIntro}</p>
            </div>

            <ol className="flex flex-col gap-8">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-5 border-b border-line pb-8 last:border-b-0 last:pb-0">
                  <span className="gradient-text shrink-0 font-serif text-[2.6rem] leading-none">{index + 1}</span>
                  <div>
                    <h3 className="text-[1.08rem] font-semibold tracking-[-0.01em]">{step.title}</h3>
                    <p className="mt-2 max-w-xl text-[0.92rem] leading-relaxed text-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-20 border-t border-line pt-14">
            <div className="max-w-2xl">
              <p className="text-[0.84rem] font-semibold text-accent">{props.pointsEyebrow}</p>
              <h2 className="mt-2 text-balance font-serif text-[2rem] font-normal leading-[1.02] tracking-[-0.015em] sm:text-[2.6rem]">
                {props.pointsHeading}
              </h2>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">{props.pointsIntro}</p>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {points.map((point) => (
                <article key={point.title} className="rounded-[1.4rem] border border-line bg-card p-5 backdrop-blur">
                  <h3 className="text-[1rem] font-semibold tracking-[-0.01em]">{point.title}</h3>
                  <p className="mt-2 text-[0.88rem] leading-relaxed text-muted">{point.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <Faq items={faqs} />
      </main>
      <Footer />
    </>
  );
}
