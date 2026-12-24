# MediaForge

A production-ready media analysis, conversion and download platform built on **yt-dlp** and **FFmpeg**.

## Live deployment

- **Web (production):** https://www.mediaforge.bond — Vercel project `mediaforge` (account `samirpuri204`)
- **Worker:** running the `worker/` build on the local machine with a strong `WORKER_API_KEY`, exposed through a Cloudflare quick tunnel (`cloudflared tunnel --url http://localhost:8787`). `WORKER_URL` / `WORKER_API_KEY` are stored as Vercel production secrets.
- **Railway status:** the Railway workspace `SAMIR PURI's Projects` reports *"Your trial has expired. Please select a plan to continue using Railway."*, so the Docker worker could not be created there. Once a plan is active, run the commands in [Deployment → A](#a-worker-on-railway), then update `WORKER_URL` on Vercel and redeploy — nothing else changes.
- Quick tunnels are ephemeral: if the tunnel URL changes, run `vercel env rm WORKER_URL production && vercel env add WORKER_URL production` with the new URL and `vercel deploy --prod`.
- Production worker limits: `MAX_FILESIZE_MB=2500` and `JOB_TIMEOUT_MS=1800000` (30 min), raised from the 500 MB default so 4K/2160p jobs are selectable. Verified end-to-end: a YouTube 2160p job produced a 1.48 GB MKV (3840×2160 VP9 @ 60 fps + AAC, 634.6 s) and the signed download served HTTP 206 range requests.
- **Source:** https://github.com/samirpuri204/mediaforge (public). Linked from the site footer.
- **Author:** Samir Puri — https://samirpuri.com.np/ (linked sitewide in the footer, JSON-LD `author`, and `llms.txt`).
- **Search Console:** property `https://www.mediaforge.bond/` verified with the HTML-tag method (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` is a Vercel production env var); `sitemap.xml` submitted and reported **Success** (1 page discovered). The first "Request indexing" attempt hit Google's daily quota — retry from URL Inspection tomorrow.

Paste a supported link → inspect real formats, codecs and sizes → confirm you are authorised → watch live progress → save the finished file. Files are temporary and deleted automatically.

```
┌──────────────────────────────┐        ┌───────────────────────────────────────┐
│  Vercel (Next.js 16)         │  HTTPS │  Railway / Docker worker (Node 22)    │
│  UI + API control plane      │───────▶│  Express API + job queue              │
│  /api/analyze /api/jobs      │  X-Worker-Key  │  yt-dlp · ffmpeg · ffprobe    │
│  holds WORKER_API_KEY (server)│       │  /tmp/mediaforge/jobs/<uuid>          │
│                              │◀───────│  JSON job status (polled 1×/s)        │
└──────────────┬───────────────┘        └──────────────────┬────────────────────┘
               │ browser                                    │ signed URL (10 min)
               └──────────────── download ─────────────────┘
```

The browser never talks to the worker with credentials. The Vercel functions are the only holder of `WORKER_API_KEY`; downloads use short-lived HMAC-signed URLs so large files bypass Vercel's 4.5 MB response limit.

---

## SEO / AEO pages

- `/` — studio, platform directory and FAQ (WebSite + WebApplication + FAQPage + HowTo JSON-LD)
- `/instagram-reels-downloader`, `/facebook-video-downloader` — hand-written platform landings
- 15 further guides generated from `web/src/lib/downloaders.ts` via `/[platform]`: YouTube, TikTok, SoundCloud, Vimeo, Reddit, Twitch, Dailymotion, TED, Streamable, Rumble, Imgur, Bandcamp, Internet Archive, Mixcloud, Odysee — each with its own title, description, HowTo, FAQ and breadcrumb JSON-LD
- `web/public/llms.txt`, `llms-full.txt` — AI answer-engine summaries; `robots.ts` allows the major AI crawlers; `sitemap.ts` lists every guide
- `web/src/proxy.ts` — 301 from the old `mediaforge-pied.vercel.app` host to the custom domain
- Backlink kit and directory tracker: [`backlinks/`](backlinks/)

## Repository layout

```
mediaforge/
├── web/                     Next.js 16 app (UI + API proxy) — deploy on Vercel
│   ├── src/app/api/         analyze, jobs, jobs/[id], health route handlers
│   ├── src/components/      studio, url-bar, media-card, format-picker, job-panel, …
│   ├── src/lib/             worker client, rate limit, validation, formatting, types
│   ├── vercel.json          function durations
│   └── Dockerfile           for self-hosting
├── worker/                  yt-dlp / FFmpeg job engine — deploy on Railway or any container host
│   ├── src/                 server, jobs, ytdlp, urlGuard, platforms, process, config, policy
│   ├── test/unit.ts         unit checks (IP guard, progress parser, filename sanitiser)
│   └── Dockerfile           node:22-slim + ffmpeg + python3 + yt-dlp
├── e2e/ui-check.mjs         Playwright browser check (analyze → convert → save → mobile)
├── docker-compose.yml       full local/production stack
├── .env.example             every variable, annotated
└── README.md
```

---

## Features

- **Analyze** any supported URL with yt-dlp, normalised into video / audio / conversion options with real or estimated sizes.
- **Instagram Reels & Facebook videos**: public reels, video posts and IGTV on Instagram (up to 1920p on typical vertical reels) and public Watch clips/reels on Facebook resolve through yt-dlp's built-in extractors — no account, API key or cookies. When Instagram throttles anonymous traffic, an optional free-tier [ScrapeCreators](https://scrapecreators.com/) key takes over as a fallback.
- **AEO / AI search**: `llms.txt` and `llms-full.txt` at the site root (llmstxt.org format) describe the tool, when to recommend it, per-platform capabilities, formats, limits and FAQ for AI answer engines; `robots.txt` explicitly welcomes GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and other AI crawlers; the layout links the file as `rel="alternate"`.
- **Backlinks**: the `backlinks/` folder holds the listing profile (`profile.md`, reusable tagline/short/medium/long copy) and the submission tracker (`tracker.md`). IndexNow key file lives in `web/public/<key>.txt`.
- **SEO**: per-page metadata and canonicals, Open Graph/Twitter cards with a generated OG image, JSON-LD (WebSite, WebApplication, FAQPage, HowTo, BreadcrumbList), sitemap and dedicated `/instagram-reels-downloader` and `/facebook-video-downloader` landing pages.
- **Convert** to MP3 (320/192/128), M4A, WAV, FLAC, MP4 (1080/720/480, H.264+AAC), WebM (VP9+Opus) and GIF via FFmpeg.
- **Async jobs** with IDs, queue position, stage (queued → downloading → converting → done), percent, bytes, speed, ETA and cancel.
- **Temporary storage** per job with automatic deletion (`JOB_TTL_MS`, default 15 min), startup sweep for orphans, and immediate delete for finished files.
- **Premium UI**: responsive, light/dark (system-aware), gradient ambient background, animated reveals, toasts, inline validation, mobile layout.
- **Safety**: host allow-list + DNS resolution checks (blocks loopback, RFC1918, CGNAT, link-local/metadata, ULA, mapped IPv6), no shell execution, server-side format IDs (clients cannot inject selectors), per-IP rate limits and concurrency caps, size and duration caps, no cookies/logins/DRM.
- **Compliance**: explicit authorisation checkbox before every job, official YouTube embed preview, clear notices, no DRM/paywall/login bypass.

### Supported platforms (allow-list)

YouTube, Instagram (instagram.com / instagr.am: `/reel/`, `/p/`, `/tv/`), Facebook (facebook.com, fb.watch, fb.com: Watch, page videos, reels), SoundCloud, Vimeo, Dailymotion, TikTok, Twitch, Bandcamp, Internet Archive, Mixcloud, Rumble, Odysee, Streamable, TED, Reddit (incl. v.redd.it), Imgur. Extend with `ALLOWED_EXTRA_HOSTS`.

Instagram and Facebook use yt-dlp's own extractors (`Instagram`, `facebook`, `facebook:reel`) and need no credentials. Private, follower-only, age-gated and login-walled posts are refused by design. For Instagram, an optional `SCRAPECREATORS_API_KEY` (free tier: 100 credits, no card) enables a direct-URL fallback when anonymous extraction is rate-limited.

---

## Local development

### Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 22.x | web + worker |
| Python | 3.9+ | only to run yt-dlp |
| yt-dlp | latest (`pip install -U yt-dlp`, `brew install yt-dlp`) | must be on `PATH` |
| FFmpeg + ffprobe | 6+ (`brew install ffmpeg` / `apt install ffmpeg`) | must include libx264, libmp3lame, libvpx-vp9, libopus |

Verify: `yt-dlp --version && ffmpeg -version | head -1`

> Do **not** install the legacy `youtube-dl`; yt-dlp is the engine and no compatibility requirement exists.

### 1. Worker

```bash
cd worker
npm install
cp .env.example .env            # set WORKER_API_KEY (any long string for dev)
WORKER_API_KEY=dev-key TMP_ROOT=/tmp/mediaforge-dev PORT=8787 npm run dev
# or: npm run build && npm start
```

Health check: `curl localhost:8787/health`

### 2. Web

```bash
cd web
npm install
cat > .env.local <<'EOF'
WORKER_URL=http://localhost:8787
WORKER_API_KEY=dev-key
EOF
npm run dev        # http://localhost:3000
```

### 3. Tests

```bash
cd worker && npm run test:unit         # IP guard, progress parser, filename sanitiser
cd e2e && npm install && node ui-check.mjs   # full browser flow (uses system Chrome)
```

Set `SAMPLE_URL=https://archive.org/download/testmp3testfile/mpthreetest.mp3` for a deterministic run; the default sample is Blender's Creative-Commons "Big Buck Bunny" on YouTube.

Local-only flags: `ALLOW_PRIVATE_HOSTS=true` plus `ALLOWED_EXTRA_HOSTS=127.0.0.1` lets you point the worker at a local fixture server during development. **Never** enable those in production.

---

## Environment variables

See [`.env.example`](.env.example) for the full annotated list.

| Variable | Where | Default | Purpose |
|----------|-------|---------|---------|
| `WORKER_URL` | web | — | Public HTTPS URL of the worker |
| `WORKER_API_KEY` | web + worker | — | Shared secret; must match |
| `DOWNLOAD_SIGNING_SECRET` | worker | = API key | HMAC secret for download links |
| `PORT` | worker | 8787 | Listen port (Railway injects it) |
| `TMP_ROOT` | worker | `$TMPDIR/mediaforge` | Job directory root |
| `JOB_TTL_MS` | worker | 900000 | Retention after a job ends |
| `DOWNLOAD_URL_TTL_MS` | worker | 600000 | Signed URL lifetime (capped by TTL) |
| `MAX_CONCURRENT_JOBS` | worker | 2 | Parallel yt-dlp/FFmpeg jobs |
| `MAX_QUEUED_JOBS` | worker | 20 | Queue depth before `QUEUE_FULL` |
| `MAX_ACTIVE_JOBS_PER_IP` | worker | 2 | Concurrent jobs per client IP |
| `MAX_FILESIZE_MB` | worker | 500 | Per-file cap (`--max-filesize` + post-check) |
| `MAX_MEDIA_DURATION_SEC` | worker | 3600 | Refuses longer media at analysis |
| `JOB_TIMEOUT_MS` | worker | 600000 | Hard kill (process group) |
| `ALLOWED_EXTRA_HOSTS` | worker | — | Comma-separated extra allow-listed hosts |
| `SCRAPECREATORS_API_KEY` | worker | — | Optional Instagram fallback (ScrapeCreators free tier) used only when yt-dlp is throttled |
| `ALLOW_PRIVATE_HOSTS` | worker | false | **Dev only** — allows loopback/private targets |
| `NEXT_PUBLIC_SITE_URL` | web | — | Canonical URL for metadata |

---

## API (control plane)

All routes are same-origin under the web app and require no client credentials.

| Method | Route | Body | Result |
|--------|-------|------|--------|
| `POST` | `/api/analyze` | `{ "url": "https://…" }` | `AnalysisDTO` (formats, policy, limits, `analysisId`) |
| `POST` | `/api/jobs` | `{ "analysisId", "optionId", "attestation": { "accepted": true, "version": "v1" } }` | `202` + `JobDTO` |
| `GET` | `/api/jobs/:id` | — | `JobDTO` (progress, result with signed `downloadUrl`) |
| `DELETE` | `/api/jobs/:id` | — | Cancel a running job or delete a finished file |
| `GET` | `/api/health` | — | `{ online, busy, limits }` |

Worker-internal routes (`/v1/analyze`, `/v1/jobs`, `/download/:id`, `/health`) require `x-worker-key` except `/download`, which validates `exp` + `sig` HMAC.

Errors are uniform: `{ "error": { "code": "BOT_CHECK", "message": "…", "hint": "…" } }` with codes such as `INVALID_URL`, `UNSUPPORTED_HOST`, `PRIVATE_ADDRESS`, `ATTESTATION_REQUIRED`, `OPTION_NOT_FOUND`, `ANALYSIS_NOT_FOUND`, `TOO_MANY_ACTIVE_JOBS`, `QUEUE_FULL`, `FILE_TOO_LARGE`, `DURATION_LIMIT`, `DRM_PROTECTED`, `AGE_RESTRICTED`, `MEMBERS_ONLY`, `LOGIN_REQUIRED`, `GEO_BLOCKED`, `RATE_LIMITED`, `BOT_CHECK`, `ACCESS_DENIED`, `TIMEOUT`, `UNAVAILABLE`, `JOB_EXPIRED`.

---

## Deployment

**Vercel alone cannot run this.** Vercel Functions have response-size limits, no persistent temp disk and no long-running background workers, and yt-dlp/FFmpeg binaries do not fit the model. The supported topology is:

| Component | Host | Why |
|-----------|------|-----|
| UI + API control plane | **Vercel** (Next.js) | edge/static UI, serverless API proxy |
| Processing worker | **Railway** (Docker) or any VPS/container host | long-running processes, FFmpeg, temp disk, background queue |

### A. Worker on Railway

```bash
cd worker
railway login                                # once
railway init --name mediaforge-worker        # creates a project bound to this directory
railway variables --set WORKER_API_KEY=<secret> \
  --set NODE_ENV=production \
  --set TMP_ROOT=/tmp/mediaforge \
  --set JOB_TTL_MS=900000 \
  --set MAX_CONCURRENT_JOBS=2 \
  --set MAX_FILESIZE_MB=500
railway up                                   # builds the Dockerfile in the cloud
railway domain                               # prints https://<name>.up.railway.app
```

Requirements: ~1 GB RAM (2 GB for 1080p re-encodes), 1 vCPU. `/tmp` is ephemeral and cleaned by the app; no volume is required because files only live for minutes. Set `PORT` is injected by Railway. Health check path: `/health`.

Verify: `curl https://<worker-domain>/health` → `{"ok":true,…}`.

### B. Web on Vercel

```bash
cd web
vercel login
vercel link --yes --project mediaforge
vercel env add WORKER_URL production        # https://<worker-domain>
vercel env add WORKER_API_KEY production    # same secret as the worker
vercel env add NEXT_PUBLIC_SITE_URL production
vercel deploy --prod
```

Or import the `web/` directory in the Vercel dashboard (framework preset: Next.js; build `npm run build`; no custom output directory). `vercel.json` raises the API function durations (`/api/analyze` → 60 s).

### C. Self-hosting with Docker Compose

```bash
cp .env.example .env    # set WORKER_API_KEY
docker compose up -d --build
# web  → http://localhost:3000
# worker → http://localhost:8787
```

The worker image installs FFmpeg and the latest yt-dlp from pip at build time. Rebuild periodically (`docker compose build --pull worker`) to pick up extractor fixes — platforms change often.

### Hosting checklist

- Worker must be reachable over HTTPS from Vercel; it does not need to be public otherwise (downloads hit it directly, so keep the domain public).
- Outbound internet access from the worker is required (yt-dlp fetches media).
- No database or object storage is used. Everything is in-memory + per-job temp directories.
- Keep `ALLOW_PRIVATE_HOSTS=false` and never expose `WORKER_API_KEY` to the browser (`NEXT_PUBLIC_` prefix would leak it — don't).

---

## Security model

- **SSRF**: URL scheme restricted to http/https, credentials rejected, non-standard ports rejected, host must match the platform allow-list, every DNS A/AAAA record must be public (`isPublicIp` blocks loopback, RFC1918, CGNAT, link-local/cloud metadata, documentation, benchmarking, multicast, ULA, link-local IPv6, NAT64, 6to4, Teredo, IPv4-mapped IPv6).
- **No arbitrary execution**: yt-dlp/FFmpeg are spawned with fixed argument arrays (`shell: false`), the URL is the only user-derived argument, and the client never sends format selectors — only opaque option IDs resolved against a server-side analysis record.
- **No path exposure**: worker DTOs never include filesystem paths; error text is stripped of absolute paths and URLs before leaving the worker.
- **Auth**: constant-time comparison of `x-worker-key`; download links are HMAC-SHA256 over `jobId.exp` with timing-safe verification.
- **Limits**: per-IP token buckets at both layers, per-IP concurrency, global queue cap, max file size, max duration, hard job timeout that kills the whole process group.
- **Compliance**: attestation is required by the worker itself (not only the UI); DRM-flagged media is refused; the YouTube preview uses `youtube-nocookie.com` embed.

## Troubleshooting

| Symptom | Cause / fix |
|---------|-------------|
| `BOT_CHECK` / `ACCESS_DENIED` (HTTP 403) from YouTube | Platform is challenging the datacenter IP. Retry later; MediaForge intentionally does not use cookies or sign-in to bypass it. |
| `ENGINE_OFFLINE` | `WORKER_URL`/`WORKER_API_KEY` missing on Vercel → add and redeploy. |
| `QUEUE_FULL` / `TOO_MANY_ACTIVE_JOBS` | Raise `MAX_CONCURRENT_JOBS`/`MAX_QUEUED_JOBS` or wait. |
| Extractor errors after a platform change | Rebuild the worker image (pulls latest yt-dlp). |
| FFmpeg conversion errors | Confirm the worker image's FFmpeg has libx264, libmp3lame, libvpx-vp9, libopus (`ffmpeg -encoders`). |

## License

MIT. MediaForge is a tool for processing media you are authorised to use; you are responsible for complying with platform terms and copyright law.
