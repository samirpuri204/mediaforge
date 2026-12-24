import { Cpu, FileCheck2, LockKeyhole, MonitorSmartphone, ShieldCheck, Timer, Wand2 } from "lucide-react";

export function Features() {
  const items = [
    {
      n: "01",
      icon: <Cpu className="h-5 w-5" />,
      title: "A real engine, not a mock",
      body: "Every job runs through yt-dlp and FFmpeg on an isolated worker, with live byte counts, transfer speed and ETA streamed back to your screen.",
    },
    {
      n: "02",
      icon: <Timer className="h-5 w-5" />,
      title: "Files leave early",
      body: "Temporary directories are wiped as soon as a job ends and always within the retention window. Cancel a job and its partial files go immediately.",
    },
    {
      n: "03",
      icon: <LockKeyhole className="h-5 w-5" />,
      title: "No accounts. No cookies.",
      body: "MediaForge never signs in to platforms and never touches DRM, paywalls, members-only posts or private content. If a link needs a login, it is refused.",
    },
    {
      n: "04",
      icon: <MonitorSmartphone className="h-5 w-5" />,
      title: "Built for every screen",
      body: "One responsive studio from phone to ultrawide, with dark and light themes that follow your system or your mood.",
    },
  ];

  return (
    <section id="features" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-ember">Why it feels different</p>
          <h2 className="mt-3 text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.035em] sm:text-[2.6rem]">
            A workshop, <span className="font-serif font-normal italic">not a wrapper.</span>
          </h2>
        </div>
        <p className="max-w-sm text-[0.92rem] leading-relaxed text-muted">
          The interface is the calm part. Underneath, a queue, a sandboxed process runner and cleanup routines do the unglamorous work.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.n}
            className="group relative overflow-hidden rounded-[1.5rem] border border-line bg-card p-6 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-line-strong"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--ember)_16%,transparent),transparent_70%)] opacity-0 transition duration-500 group-hover:opacity-100" />
            <div className="flex items-start justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-surface/60 text-ember">{item.icon}</span>
              <span className="font-mono text-[0.72rem] tracking-[0.18em] text-faint">{item.n}</span>
            </div>
            <h3 className="mt-5 text-[1.08rem] font-semibold tracking-[-0.015em]">{item.title}</h3>
            <p className="mt-2 max-w-md text-[0.9rem] leading-relaxed text-muted">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    {
      n: "1",
      icon: <Wand2 className="h-4 w-4" />,
      title: "Paste a link",
      body: "Drop in a public page URL from a supported platform. We check it against the allow-list and resolve it safely before anything runs.",
    },
    {
      n: "2",
      icon: <FileCheck2 className="h-4 w-4" />,
      title: "Pick a format",
      body: "See the real resolution, codecs, container and estimated size for every stream. Confirm you’re authorised, then start the job.",
    },
    {
      n: "3",
      icon: <ShieldCheck className="h-4 w-4" />,
      title: "Save your file",
      body: "Watch progress, speed and ETA in real time. When it’s ready, the file downloads straight to your device — then it’s deleted.",
    },
  ];

  return (
    <section id="how" className="border-y border-line bg-[color-mix(in_srgb,var(--surface)_45%,transparent)]">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8">
        <div className="max-w-xl">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-ember">Three moves</p>
          <h2 className="mt-3 text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.035em] sm:text-[2.5rem]">
            From link to <span className="font-serif font-normal italic">local file.</span>
          </h2>
        </div>

        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
          {steps.map((step) => (
            <li key={step.n} className="relative">
              <div className="flex items-center gap-3">
                <span className="gradient-text font-serif text-[3.4rem] leading-none">{step.n}</span>
                <span className="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface/60 text-ember">{step.icon}</span>
              </div>
              <h3 className="mt-4 text-[1.05rem] font-semibold tracking-[-0.01em]">{step.title}</h3>
              <p className="mt-2 max-w-sm text-[0.9rem] leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Faq() {
  const faqs = [
    {
      q: "Which platforms can I use?",
      a: "YouTube, SoundCloud, Vimeo, Dailymotion, TikTok, Twitch, Bandcamp, Internet Archive, Mixcloud, Rumble, Odysee, Streamable, TED, Reddit and Imgur. The list is an explicit allow-list — other sites are rejected before any request is made, which also keeps the worker away from internal networks.",
    },
    {
      q: "Is downloading always allowed?",
      a: "No. Only download media you own, have the rights holder’s permission to download, or are otherwise authorised to access. Many platforms restrict downloading in their terms; YouTube content, for example, should be watched in the official player unless the licence or the creator permits downloading. MediaForge makes you confirm authorisation before every job and refuses anything that requires a login, membership or DRM removal.",
    },
    {
      q: "Where do my files go?",
      a: "Into a per-job temporary directory on the worker. When the job finishes, the files are deleted automatically at the end of the retention window (15 minutes by default), and you can delete a finished file immediately from the job panel. Download links are signed and expire with the file.",
    },
    {
      q: "Why did a job fail?",
      a: "Common reasons: the platform temporarily rate-limited the server, the video is region-locked, age-restricted, members-only or private, or the file exceeds the size or duration limit. MediaForge returns a specific code and message for each case instead of a generic error, and never retries with credentials to get around a block.",
    },
    {
      q: "Can I run this myself?",
      a: "Yes. The project ships as two pieces: a Next.js control plane you can host on Vercel and a Dockerized worker running yt-dlp and FFmpeg on any container host. The README covers local development, production deployment and every environment variable.",
    },
  ];

  return (
    <section id="faq" className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
      <div className="text-center">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-ember">Good to know</p>
        <h2 className="mt-3 text-[2rem] font-semibold leading-[1.08] tracking-[-0.035em] sm:text-[2.4rem]">
          Questions, <span className="font-serif font-normal italic">answered.</span>
        </h2>
      </div>

      <div className="mt-10 divide-y divide-line overflow-hidden rounded-[1.5rem] border border-line bg-card backdrop-blur">
        {faqs.map((item) => (
          <details key={item.q} className="group px-5 py-4 sm:px-6">
            <summary className="focus-ring flex items-center justify-between gap-4 rounded-lg text-[0.96rem] font-medium">
              {item.q}
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line text-muted transition duration-300 group-open:rotate-45 group-open:border-ember group-open:text-ember">
                +
              </span>
            </summary>
            <p className="mt-3 max-w-2xl text-[0.88rem] leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
