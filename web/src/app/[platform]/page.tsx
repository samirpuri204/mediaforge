import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlatformLanding } from "@/components/platform-landing";
import { DOWNLOADER_PAGES, GUIDE_SAMPLES, getDownloaderPage, type DownloaderPage } from "@/lib/downloaders";
import { breadcrumbJsonLd, faqJsonLd, howToJsonLd, webAppJsonLd } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return DOWNLOADER_PAGES.map((page) => ({ platform: page.slug }));
}

export function generateMetadata({ params }: { params: Promise<{ platform: string }> }): Promise<Metadata> {
  return params.then(({ platform }) => {
    const page = getDownloaderPage(platform);
    if (!page) return {};
    const path = `/${page.slug}`;
    return {
      title: page.title,
      description: page.description,
      keywords: page.keywords,
      alternates: { canonical: path },
      openGraph: {
        type: "website",
        url: path,
        siteName: "MediaForge",
        locale: "en_US",
        title: page.title,
        description: page.description,
        images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `MediaForge — ${page.name} downloader` }],
      },
      twitter: {
        card: "summary_large_image",
        title: page.title,
        description: page.description,
        images: ["/opengraph-image"],
      },
    };
  });
}

function pageJsonLd(page: DownloaderPage) {
  const path = `/${page.slug}`;
  return [
    webAppJsonLd({
      path,
      name: `MediaForge — ${page.name} downloader`,
      description: page.description,
      featureList: page.points.slice(0, 4).map((point) => point.title),
    }),
    howToJsonLd({ name: `How to download from ${page.name}`, steps: page.steps, path }),
    faqJsonLd(page.faqs),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: `${page.name} downloader`, path },
    ]),
  ];
}

export default async function DownloaderGuidePage({ params }: { params: Promise<{ platform: string }> }) {
  const { platform } = await params;
  const page = getDownloaderPage(platform);
  if (!page) notFound();

  return (
    <PlatformLanding
      name={page.name}
      navLinks={[
        { href: "/#studio", label: "Studio" },
        { href: "#details", label: "How it works" },
        { href: "#faq", label: "FAQ" },
        { href: "/#platforms", label: "All platforms" },
      ]}
      hero={{ badge: page.badge, title: <>{page.headline}</>, subtitle: page.subtitle }}
      samples={GUIDE_SAMPLES}
      stepsEyebrow="Three moves"
      stepsHeading={<>Link to file, in under a minute.</>}
      stepsIntro={page.stepsIntro}
      steps={page.steps}
      pointsEyebrow={page.pointsEyebrow}
      pointsHeading={<>{page.pointsHeading}</>}
      pointsIntro={page.pointsIntro}
      points={page.points}
      faqs={page.faqs}
      jsonLd={pageJsonLd(page)}
    />
  );
}
