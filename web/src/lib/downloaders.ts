import type { SampleLink } from "@/components/url-bar";

export interface DownloaderStep {
  title: string;
  body: string;
}

export interface DownloaderPage {
  /** Route segment, e.g. "youtube-video-downloader" → /youtube-video-downloader */
  slug: string;
  /** Matches an id in PLATFORM_CATALOG */
  platformId: string;
  name: string;
  title: string;
  description: string;
  keywords: string[];
  badge: string;
  headline: string;
  subtitle: string;
  steps: DownloaderStep[];
  stepsIntro: string;
  pointsEyebrow: string;
  pointsHeading: string;
  pointsIntro: string;
  points: DownloaderStep[];
  faqs: { q: string; a: string }[];
}

/** Shared, verified samples so every guide can be tried without pasting a link. */
export const GUIDE_SAMPLES: SampleLink[] = [
  { label: "Big Buck Bunny 4K (CC-BY, YouTube)", url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ", color: "#FF3B30" },
  { label: "Big Buck Bunny 720p (CC-BY, Archive)", url: "https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4", color: "#8A8F98" },
];

const GENERIC_LAST_STEP: DownloaderStep = {
  title: "Pick a stream and save",
  body: "Choose the video or audio row you want, tick the confirmation that you are authorised to download the content, and press the download button. MediaForge fetches the stream, muxes audio with FFmpeg and hands the finished file to your browser. Files are deleted from the worker when the job ends.",
};

export const DOWNLOADER_PAGES: DownloaderPage[] = [
  {
    slug: "youtube-video-downloader",
    platformId: "youtube",
    name: "YouTube",
    title: "YouTube Video Downloader — save public videos up to 4K",
    description:
      "Paste a public YouTube, youtu.be or Shorts link and pick any stream YouTube publishes, from 144p to 4K, or extract audio as MP3. Free, no sign-in, no install.",
    keywords: [
      "youtube video downloader",
      "download youtube video",
      "youtube to mp4",
      "youtube to mp3",
      "youtube shorts downloader",
      "4k youtube downloader",
      "youtu.be downloader",
    ],
    badge: "YouTube videos and Shorts, resolved with yt-dlp",
    headline: "Save a public YouTube video in the quality you actually want.",
    subtitle:
      "Paste a watch, youtu.be or /shorts/ link. MediaForge lists every video and audio stream YouTube publishes — with real heights, codecs and sizes — then merges the one you pick with FFmpeg. No account, no browser extension.",
    stepsIntro:
      "YouTube splits high resolutions into separate video and audio streams. MediaForge handles the pairing, so you just choose a row and save.",
    steps: [
      {
        title: "Copy the video link",
        body: "In the YouTube app tap Share → Copy link, or copy the address bar on the web. Links shaped like youtube.com/watch?v=…, youtu.be/… and youtube.com/shorts/… are all accepted.",
      },
      {
        title: "Paste and analyze",
        body: "MediaForge runs yt-dlp against the public page and builds a table of every format on offer: resolution, video codec, audio codec, container and estimated size. Audio-only streams and ready-made MP3/M4A conversions sit in their own tab.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this YouTube downloader",
    pointsHeading: "Every stream, labelled honestly.",
    pointsIntro:
      "No “HD” badges hiding a 360p file. The table shows the exact stream YouTube serves to an anonymous visitor, so what you pick is what you get.",
    points: [
      {
        title: "Up to 4K when the upload has it",
        body: "Creators who uploaded 1440p or 2160p streams expose them to logged-out requests, and MediaForge lists them next to 720p and 1080p. Tall videos such as Shorts show their real vertical resolution too.",
      },
      {
        title: "MP3 and M4A without another tool",
        body: "Open the Convert tab to re-encode the audio track to MP3, M4A, WAV or FLAC, or to remux video into MP4 or WebM. FFmpeg does the work on the worker, so nothing is installed on your device.",
      },
      {
        title: "Built for long videos",
        body: "The hosted worker accepts media up to 60 minutes and 2.5 GB per job and streams progress, speed and ETA while it runs. Self-hosting raises both limits with two environment variables.",
      },
      {
        title: "Private, age-restricted and paid content is refused",
        body: "MediaForge never signs in, never reads cookies and never bypasses DRM or paywalls. If YouTube asks for a session, you get a plain explanation instead of a broken download.",
      },
    ],
    faqs: [
      {
        q: "How do I download a YouTube video to MP4?",
        a: "Copy the video link, paste it into the MediaForge studio and press Analyze. Pick a video stream (MP4 or WebM containers are both listed), confirm you are allowed to download the content and start the download. If you need a strict H.264 MP4 for an older player, choose the MP4 conversion in the Convert tab.",
      },
      {
        q: "Do I need a YouTube account or to sign in?",
        a: "No. MediaForge resolves public videos with yt-dlp as a logged-out visitor. It does not ask for your Google account, does not use browser cookies and refuses private, members-only and age-restricted videos that would need a session.",
      },
      {
        q: "Can I download YouTube Shorts?",
        a: "Yes. Paste a youtube.com/shorts/… link exactly as you would a normal watch link. Shorts are vertical videos, so the resolution table shows heights greater than widths, and the same MP4, WebM and audio options apply.",
      },
      {
        q: "How do I convert a YouTube video to MP3?",
        a: "Analyze the link, open the Convert tab and choose MP3. FFmpeg extracts the audio track and encodes it on the worker; the finished MP3 is offered as a separate download. The original M4A track is also available directly in the Audio tab if you want to skip re-encoding.",
      },
      {
        q: "Is there a length or file-size limit?",
        a: "The hosted demo allows up to 60 minutes of media and 2.5 GB per file. Longer videos or bigger files can be handled by self-hosting the worker and raising MAX_MEDIA_DURATION_SEC and MAX_FILESIZE_MB in its environment.",
      },
      {
        q: "Is MediaForge free?",
        a: "Yes. There is no sign-up, no watermark and no paywall. MediaForge is open source — a Next.js front end plus a worker running yt-dlp and FFmpeg — so you can also run the whole stack yourself.",
      },
    ],
  },
  {
    slug: "tiktok-video-downloader",
    platformId: "tiktok",
    name: "TikTok",
    title: "TikTok Video Downloader — save public TikToks as MP4",
    description:
      "Download public TikTok videos as MP4 at the quality TikTok serves. Paste a tiktok.com or vm.tiktok.com link — free, no login, no app install, no redirects.",
    keywords: [
      "tiktok video downloader",
      "download tiktok video",
      "tiktok to mp4",
      "save tiktok video",
      "tiktok downloader without login",
      "vm.tiktok.com downloader",
    ],
    badge: "Public TikTok videos, resolved with yt-dlp",
    headline: "Save a public TikTok clip as a clean MP4.",
    subtitle:
      "Paste a tiktok.com or vm.tiktok.com share link. MediaForge resolves the post, lists the streams TikTok serves and gives you the MP4 or the audio track — without an account, an app or a redirect chain.",
    stepsIntro:
      "TikTok share links hide the real post behind a short URL. MediaForge follows it on the server and shows you the actual file sizes before anything is downloaded.",
    steps: [
      {
        title: "Copy the share link",
        body: "Tap Share on the TikTok post and choose Copy link. Short links such as vm.tiktok.com/… or vt.tiktok.com/… and full www.tiktok.com/@user/video/… URLs are both accepted.",
      },
      {
        title: "Analyze the link",
        body: "The worker follows the short link, fetches the public post and lists every stream it exposes with its codec, container and estimated size — plus the post's audio as a separate option.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this TikTok downloader",
    pointsHeading: "The clip you saw, as a file you keep.",
    pointsIntro:
      "TikTok download sites are usually ad walls with a fake progress bar. MediaForge is the opposite: one input, real progress, a file you can verify.",
    points: [
      {
        title: "Original streams, not screen recordings",
        body: "You get the MP4 that TikTok serves to the web player, so the video is not re-encoded or letterboxed by a third party.",
      },
      {
        title: "Audio on its own",
        body: "Save the sound as M4A or convert it to MP3 from the same analysis — useful for sounds you are allowed to reuse.",
      },
      {
        title: "No account and no cookies",
        body: "Public posts resolve anonymously. Anything that needs a session — private accounts, follower-only posts, region-locked content — is refused with a clear message.",
      },
    ],
    faqs: [
      {
        q: "How do I download a TikTok video without an app?",
        a: "Open the post in TikTok, tap Share → Copy link, then paste the link into the MediaForge studio and press Analyze. Pick the MP4 stream and confirm the download. There is nothing to install and no account to create.",
      },
      {
        q: "Why does a TikTok link sometimes fail?",
        a: "TikTok requires a signed-in session for private accounts, follower-only posts, some region-locked videos and content it has removed. MediaForge does not sign in or use cookies, so those links are refused by design. Public posts can also be briefly rate-limited by TikTok; waiting a minute and retrying usually works.",
      },
      {
        q: "What quality is the TikTok MP4?",
        a: "Whatever TikTok publishes for the post to an anonymous web visitor. The analyze table shows the real width, height, codec and estimated size of each stream so you can see it before downloading.",
      },
      {
        q: "Can I save the TikTok sound as MP3?",
        a: "Yes. After analyzing the link, open the Audio or Convert tab and choose MP3. Only download sounds you have the right to use.",
      },
      {
        q: "Is MediaForge's TikTok downloader free?",
        a: "Yes. It is free, has no watermark added by us and is open source. Self-hosters run their own worker so nothing depends on a shared queue.",
      },
    ],
  },
  {
    slug: "soundcloud-mp3-downloader",
    platformId: "soundcloud",
    name: "SoundCloud",
    title: "SoundCloud MP3 Downloader — save public tracks as MP3 or M4A",
    description:
      "Paste a public SoundCloud track link and convert it to MP3, M4A, WAV or FLAC with FFmpeg. No sign-in, no app, no ads — streams the page already serves.",
    keywords: [
      "soundcloud downloader",
      "soundcloud to mp3",
      "soundcloud mp3 downloader",
      "download soundcloud track",
      "soundcloud to wav",
      "soundcloud flac converter",
    ],
    badge: "Public SoundCloud tracks, converted with FFmpeg",
    headline: "Turn a public SoundCloud track into the audio file you need.",
    subtitle:
      "Paste a soundcloud.com track link. MediaForge lists the audio streams SoundCloud exposes for anonymous visitors and lets FFmpeg convert them to MP3, M4A, WAV or FLAC — no account, no browser extension.",
    stepsIntro:
      "SoundCloud serves progressive and HLS audio depending on the track. MediaForge resolves both and puts the available conversions in one list.",
    steps: [
      {
        title: "Copy the track URL",
        body: "Use the Share button on a public track and copy the link, or copy it from the browser address bar. Links look like soundcloud.com/artist/track-name.",
      },
      {
        title: "Analyze it",
        body: "The worker resolves the track with yt-dlp and shows the available audio streams with codec, bitrate hints and estimated size, alongside ready-made MP3, M4A, WAV and FLAC conversions.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this SoundCloud downloader",
    pointsHeading: "Audio in, audio out, nothing extra.",
    pointsIntro:
      "No “download MP3” buttons that install toolbars. Just the track the artist left public, converted on the server and deleted afterwards.",
    points: [
      {
        title: "Lossless options when the source allows",
        body: "FLAC and WAV conversions are available from the Convert tab. They keep the decoded samples intact, though they cannot add detail the uploaded file never had.",
      },
      {
        title: "MP3 for everything else",
        body: "MP3 is the default choice for phones, car stereos and older players. Pick it and the worker re-encodes with FFmpeg in one pass.",
      },
      {
        title: "Only public tracks",
        body: "Tracks that are private, region-locked, taken down or require a Go+ subscription are refused. MediaForge does not sign in or use cookies.",
      },
      {
        title: "Honest about previews",
        body: "Some SoundCloud uploads only expose a short preview to logged-out listeners. MediaForge downloads exactly what the page serves and shows the real duration, so a 30-second preview is never passed off as the full track.",
      },
    ],
    faqs: [
      {
        q: "How do I convert a SoundCloud track to MP3?",
        a: "Copy the public track link, paste it into the MediaForge studio and press Analyze. Open the Convert tab, choose MP3 and start the job. FFmpeg re-encodes on the worker and the finished MP3 downloads to your device.",
      },
      {
        q: "Is the SoundCloud download lossless?",
        a: "It can be as good as the source. FLAC and WAV conversions preserve what SoundCloud serves, but SoundCloud's own stream is what it is — a transcode cannot restore detail the uploaded master had if the stream is compressed.",
      },
      {
        q: "Why do some SoundCloud tracks fail?",
        a: "Private tracks, region-restricted uploads, Go+-only tracks and removed songs need a signed-in or paid session. MediaForge only resolves what a logged-out visitor can play, so those fail with a clear explanation.",
      },
      {
        q: "Why is my SoundCloud download only 30 seconds long?",
        a: "SoundCloud serves some uploads to logged-out listeners as previews only. MediaForge downloads what the page actually provides and reports the real duration in the analysis table; it does not sign in to unlock full streams.",
      },
      {
        q: "Is downloading SoundCloud tracks legal?",
        a: "Only download tracks you own, tracks licensed for reuse (for example Creative Commons), or tracks where the artist allows downloads. MediaForge does not grant any licence — respect the artist and applicable law.",
      },
    ],
  },
  {
    slug: "vimeo-video-downloader",
    platformId: "vimeo",
    name: "Vimeo",
    title: "Vimeo Video Downloader — save public Vimeo videos",
    description:
      "Paste a public Vimeo link, inspect the resolutions the creator published and download the one you need as MP4. Free, no account, no extension, no ads.",
    keywords: [
      "vimeo video downloader",
      "download vimeo video",
      "vimeo to mp4",
      "save vimeo video",
      "vimeo downloader without login",
    ],
    badge: "Public Vimeo videos, resolved with yt-dlp",
    headline: "Download a public Vimeo video at the resolution it was published in.",
    subtitle:
      "Paste a vimeo.com link. MediaForge lists the progressive and adaptive streams the video exposes, merges audio with FFmpeg and gives you a standard MP4 — no account, no extension.",
    stepsIntro:
      "Vimeo creators choose which downloads to expose. MediaForge reads the player config the page serves and lists exactly what is reachable anonymously.",
    steps: [
      {
        title: "Copy the Vimeo link",
        body: "Copy the address bar or the Share link on a public video. Links like vimeo.com/123456789 and player.vimeo.com/video/… are both accepted.",
      },
      {
        title: "Analyze the video",
        body: "The worker resolves the page with yt-dlp and lists each resolution with codec, container and estimated size, plus the audio-only options.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Vimeo downloader",
    pointsHeading: "Made for portfolios, not just cat videos.",
    pointsIntro:
      "Vimeo is where filmmakers and agencies host reels, case studies and client cuts. Getting a clean copy of your own upload should not require a sketchy site.",
    points: [
      {
        title: "The creator's own renditions",
        body: "MediaForge shows the exact heights Vimeo prepared for the video — 540p, 720p, 1080p or higher — instead of inventing an “HD” label.",
      },
      {
        title: "MP4 by default",
        body: "Progressive streams download as-is; adaptive video is muxed with its audio track into an MP4 you can drop into any editor.",
      },
      {
        title: "Respects password-protected videos",
        body: "Vimeo videos with a password, domain restriction or privacy setting are refused. MediaForge does not guess passwords or reuse cookies.",
      },
    ],
    faqs: [
      {
        q: "How do I download my own Vimeo video?",
        a: "If the video is public, paste its link into MediaForge, analyze, choose the highest resolution and download. If it is private or password-protected, download the original from your Vimeo account settings instead — MediaForge cannot sign in for you.",
      },
      {
        q: "Which resolutions are available?",
        a: "Only those the creator and Vimeo expose to anonymous viewers. The analyze table lists each stream with its real width, height, codec and estimated size.",
      },
      {
        q: "Can I download Vimeo videos with audio?",
        a: "Yes. When Vimeo serves video and audio separately, FFmpeg merges them into one file before the download starts.",
      },
      {
        q: "Does MediaForge work with Vimeo Showcase or portfolio pages?",
        a: "Individual public video links are supported. Paste the specific vimeo.com/<id> link of the video you want rather than a showcase page URL.",
      },
      {
        q: "Is it free?",
        a: "Yes — free, open source and without an account. The hosted worker deletes files as soon as the job ends.",
      },
    ],
  },
  {
    slug: "reddit-video-downloader",
    platformId: "reddit",
    name: "Reddit",
    title: "Reddit Video Downloader — save v.redd.it clips with sound",
    description:
      "Download public Reddit video posts with audio merged, as MP4 or audio-only. Paste a post link or v.redd.it URL — free, no login, no ads, no app.",
    keywords: [
      "reddit video downloader",
      "download reddit video",
      "v.redd.it downloader",
      "reddit video with audio",
      "reddit to mp4",
      "save reddit gif",
    ],
    badge: "Public Reddit posts, with video and audio merged",
    headline: "Save a Reddit video with its sound intact.",
    subtitle:
      "Paste a reddit.com post link or a v.redd.it URL. Reddit serves video and audio as separate DASH streams — MediaForge fetches both and muxes them with FFmpeg into one MP4.",
    stepsIntro:
      "Reddit is the classic case of a video without sound when downloaded badly. Here is how MediaForge avoids that.",
    steps: [
      {
        title: "Copy the post link",
        body: "Use Share → Copy link on the post, or paste the address bar URL. Both www.reddit.com/r/…/comments/… and old.reddit.com versions work, and direct v.redd.it links are accepted.",
      },
      {
        title: "Analyze the post",
        body: "The worker resolves the post with yt-dlp, finds the DASH video and audio streams Reddit stores and lists them together with the available audio-only formats.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Reddit downloader",
    pointsHeading: "Video and audio, finally in one file.",
    pointsIntro:
      "Downloading the raw v.redd.it video gives you a silent clip. Muxing the DASH audio track back in is the whole point.",
    points: [
      {
        title: "Sound included",
        body: "FFmpeg merges Reddit's separate video and audio streams into a single MP4, or into an MKV when the codecs require it.",
      },
      {
        title: "Posts and direct links",
        body: "Both full post URLs and direct v.redd.it links resolve through yt-dlp's Reddit extractor, so whichever you copied from the app will work.",
      },
      {
        title: "Works on old and new Reddit",
        body: "Links copied from the redesign, old.reddit.com or the mobile share sheet all point at the same post and resolve the same way.",
      },
    ],
    faqs: [
      {
        q: "Why does my Reddit video download without audio?",
        a: "Reddit serves video and audio as two separate streams. A player stitches them together live; a plain file download only grabs the video. MediaForge downloads both streams and muxes them with FFmpeg so the result has sound.",
      },
      {
        q: "How do I download a Reddit video as MP4?",
        a: "Paste the post link into the studio and press Analyze. Choose the video stream — the merged output is an MP4, or MKV if the source uses codecs MP4 cannot hold — confirm and download.",
      },
      {
        q: "Does it work for NSFW or private subreddits?",
        a: "No. Posts behind a login, age gate or private community cannot be resolved without a session, and MediaForge does not sign in.",
      },
      {
        q: "Can I save just the audio from a Reddit post?",
        a: "Yes. Open the Audio or Convert tab after analyzing and choose M4A or MP3.",
      },
      {
        q: "Is there a length limit?",
        a: "The hosted worker handles media up to 60 minutes and 2.5 GB per file, which covers essentially all Reddit uploads.",
      },
    ],
  },
  {
    slug: "twitch-clip-downloader",
    platformId: "twitch",
    name: "Twitch",
    title: "Twitch Clip Downloader — save public clips and VODs as MP4",
    description:
      "Paste a public Twitch clip or VOD link and download it as MP4, or pull the audio as MP3. Clips resolve without an account — free, no login, no app.",
    keywords: [
      "twitch clip downloader",
      "download twitch clip",
      "twitch vod downloader",
      "twitch to mp4",
      "save twitch clip",
      "twitch clip to mp3",
    ],
    badge: "Public Twitch clips, resolved anonymously",
    headline: "Keep the clip before it expires.",
    subtitle:
      "Paste a clips.twitch.tv or twitch.tv/<channel>/clip/… link. MediaForge resolves the public clip with yt-dlp and hands you an MP4 at the highest quality Twitch serves — no account, no extension.",
    stepsIntro:
      "Clips are short, public and permanent, which makes them the easiest Twitch content to resolve without a session. Here is the flow.",
    steps: [
      {
        title: "Copy the clip link",
        body: "On the clip page or in the Twitch app, tap Share → Copy link. Links look like clips.twitch.tv/SlugName or twitch.tv/channel/clip/SlugName.",
      },
      {
        title: "Analyze the clip",
        body: "MediaForge loads the clip's public metadata and lists each source quality Twitch offers, with codec, container and estimated size, plus audio-only options.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Twitch downloader",
    pointsHeading: "Clips yes, paywalled VODs no.",
    pointsIntro:
      "MediaForge does the thing you need for public clips and is upfront about the parts of Twitch that require a login.",
    points: [
      {
        title: "Every source quality",
        body: "Twitch stores clips at several qualities. The analyze table lists them all so you can take the 1080p source or a smaller 360p copy.",
      },
      {
        title: "Audio for editing",
        body: "Pull the clip's audio as M4A or MP3 when you only need the moment — no video re-encode needed.",
      },
      {
        title: "Sub-only VODs are refused",
        body: "Full VODs frequently require a subscriber session or have expired from storage. MediaForge does not sign in, so it only downloads what a logged-out visitor can play.",
      },
    ],
    faqs: [
      {
        q: "How do I download a Twitch clip?",
        a: "Open the clip, copy its link, paste it into MediaForge and press Analyze. Choose the quality you want, confirm you are allowed to save the content and start the download. The result is an MP4.",
      },
      {
        q: "Can I download a full Twitch VOD?",
        a: "Only when it is publicly playable without a session. Many VODs are subscriber-only or have expired, and MediaForge does not sign in to Twitch. If the VOD resolves, the hosted worker's 60-minute limit applies per job.",
      },
      {
        q: "Do clips have audio?",
        a: "Yes. Twitch serves clip audio inside the same stream, so the MP4 includes it, and the Audio tab also exposes it as a separate file for conversion to MP3.",
      },
      {
        q: "Is it free to download clips?",
        a: "Yes. No account, no watermark and no paywall. MediaForge is open source and can be self-hosted.",
      },
      {
        q: "Will the clip be deleted from Twitch?",
        a: "MediaForge does not touch Twitch. Clips are generally permanent, but downloading your own clip is the safest way to keep it.",
      },
    ],
  },
  {
    slug: "dailymotion-video-downloader",
    platformId: "dailymotion",
    name: "Dailymotion",
    title: "Dailymotion Video Downloader — save public videos as MP4",
    description:
      "Download public Dailymotion videos in the exact quality published, from 240p to 1080p and beyond. Paste a dai.ly or dailymotion.com link — free, no login.",
    keywords: [
      "dailymotion downloader",
      "dailymotion video downloader",
      "download dailymotion video",
      "dailymotion to mp4",
      "save dailymotion video",
      "dai.ly downloader",
    ],
    badge: "Public Dailymotion videos, every quality tier",
    headline: "Save a Dailymotion video in the tier you need.",
    subtitle:
      "Paste a dailymotion.com or dai.ly link. MediaForge lists every quality Dailymotion encodes and gives you the MP4 — or the audio track on its own — without an account or a sketchy redirect.",
    stepsIntro:
      "Dailymotion publishes several quality renditions per video. MediaForge just maps them into a table and lets you pick.",
    steps: [
      {
        title: "Copy the video link",
        body: "Copy the address bar or share link from a public video. Both dailymotion.com/video/… and short dai.ly/… URLs are accepted.",
      },
      {
        title: "Analyze it",
        body: "The worker resolves the video with yt-dlp and shows each quality tier — typically 240p, 480p, 720p and 1080p — with codec and estimated size.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Dailymotion downloader",
    pointsHeading: "Simple input, real files.",
    pointsIntro:
      "Dailymotion hosts a lot of news, sports and regional content that never appears elsewhere. Saving a public copy should take one paste.",
    points: [
      {
        title: "All renditions listed",
        body: "Pick the smallest file that is sharp enough, or the highest tier for archive quality — the table shows both size and resolution.",
      },
      {
        title: "Audio extraction included",
        body: "Convert the audio to MP3, M4A, WAV or FLAC from the same analysis when you only need the sound.",
      },
      {
        title: "No session required",
        body: "Public videos resolve anonymously. Private, deleted or geo-restricted videos are refused instead of failing silently.",
      },
    ],
    faqs: [
      {
        q: "How do I download a Dailymotion video?",
        a: "Copy the public video URL, paste it into the MediaForge studio and press Analyze. Choose the quality tier, confirm the download and save the MP4.",
      },
      {
        q: "Which quality should I pick?",
        a: "1080p when Dailymotion offers it and you need detail; 720p for most screens; 480p or 240p when the file size matters. The estimated size for each row is shown before you download.",
      },
      {
        q: "Does it work with dai.ly short links?",
        a: "Yes. dai.ly links redirect to the full video page and MediaForge follows them on the server.",
      },
      {
        q: "Why is a Dailymotion video refused?",
        a: "Private videos, content removed by Dailymotion, and videos restricted to certain countries need information MediaForge does not have. It resolves only what a logged-out visitor in the worker's region can see.",
      },
      {
        q: "Is there a cost?",
        a: "No. MediaForge is free and open source, with no sign-up and no watermark.",
      },
    ],
  },
  {
    slug: "ted-talk-downloader",
    platformId: "ted",
    name: "TED",
    title: "TED Talk Downloader — save talks as MP4 or audio",
    description:
      "Download public TED and TED-Ed talks as MP4 or MP3. Paste a ted.com/talks link, pick a quality and save the talk, with the audio track available for listening.",
    keywords: [
      "ted talk downloader",
      "download ted talk",
      "ted talk mp4",
      "ted talk mp3",
      "ted-ed downloader",
      "save ted talk video",
    ],
    badge: "Public TED and TED-Ed talks",
    headline: "Keep a TED talk for the flight, the commute or the archive.",
    subtitle:
      "Paste a ted.com/talks/… link. MediaForge lists the video qualities TED publishes and the audio track on its own, so a talk becomes an MP4 or an MP3 you own a copy of.",
    stepsIntro:
      "TED talks are published in several resolutions and as separate audio. MediaForge resolves both from one link.",
    steps: [
      {
        title: "Copy the talk link",
        body: "Open the talk on ted.com, copy the address bar or use the share button. URLs look like ted.com/talks/speaker_title or ted.com/talks/lang/en/….",
      },
      {
        title: "Analyze the talk",
        body: "The worker resolves the page with yt-dlp and lists the available video qualities with codecs and sizes, plus an audio-only stream.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this TED downloader",
    pointsHeading: "Offline talks, without an app.",
    pointsIntro:
      "The TED app has an offline mode; the website does not. MediaForge fills that gap for talks that are free to watch.",
    points: [
      {
        title: "Video or audio",
        body: "Take the video to watch offline, or the audio track to listen on a phone or a podcast app after converting to MP3.",
      },
      {
        title: "Quality tiers listed",
        body: "TED publishes several resolutions per talk. The table shows the real height and estimated size for each.",
      },
      {
        title: "Subtitles are not bundled",
        body: "MediaForge downloads the media streams only. If you need captions, use the official TED transcript or download options on the talk page.",
      },
    ],
    faqs: [
      {
        q: "Can I download a TED talk for offline viewing?",
        a: "Yes, for public talks on ted.com. Paste the link, analyze it, choose a video quality and download the MP4.",
      },
      {
        q: "Can I get a TED talk as MP3?",
        a: "Yes. Pick the audio stream directly, or convert it to MP3 from the Convert tab. The hosted worker's 60-minute limit covers normal talks; very long ones may need self-hosting with a higher limit.",
      },
      {
        q: "Are subtitles or transcripts included?",
        a: "No. MediaForge handles video and audio streams only. TED publishes transcripts on each talk page and in its own apps.",
      },
      {
        q: "What about TED-Ed lessons?",
        a: "Public TED-Ed videos hosted on ted.com resolve like any other TED link. Paste the lesson's video URL.",
      },
      {
        q: "Can I reuse a TED talk in my own work?",
        a: "Only if its licence allows it — TED talks are covered by TED's terms and the speaker's rights. Downloading is not a licence to redistribute.",
      },
    ],
  },
  {
    slug: "streamable-video-downloader",
    platformId: "streamable",
    name: "Streamable",
    title: "Streamable Video Downloader — save clips as MP4",
    description:
      "Paste a streamable.com link and download the clip as MP4 at the quality Streamable serves. Free, no account, no extension, no redirect pages.",
    keywords: [
      "streamable downloader",
      "streamable video downloader",
      "download streamable video",
      "streamable to mp4",
      "save streamable clip",
    ],
    badge: "Public Streamable clips as MP4",
    headline: "Download a Streamable clip in one paste.",
    subtitle:
      "Paste a streamable.com/… link. MediaForge resolves the short clip, lists the qualities Streamable encodes and gives you a plain MP4 — no account and no ad-covered downloader page.",
    stepsIntro:
      "Streamable clips are short and public by default, which makes them quick to resolve and download.",
    steps: [
      {
        title: "Copy the clip link",
        body: "Copy the URL from the address bar or the share dialog — links look like streamable.com/abcd12.",
      },
      {
        title: "Analyze the clip",
        body: "The worker resolves the page with yt-dlp and lists each available MP4 quality with its resolution and estimated size.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Streamable downloader",
    pointsHeading: "Small clips, no friction.",
    pointsIntro:
      "Streamable is where people drop short screen recordings and gameplay moments. Saving one should not require installing anything.",
    points: [
      {
        title: "Plain MP4",
        body: "Streamable already serves MP4, so the file downloads without any container conversion.",
      },
      {
        title: "Quality options",
        body: "When Streamable offers more than one rendition, each is listed with its real resolution and size.",
      },
      {
        title: "Deleted clips explained",
        body: "Streamable removes clips after inactivity. A 404 on the source shows up as a clear error rather than a generic failure.",
      },
    ],
    faqs: [
      {
        q: "How do I save a Streamable video?",
        a: "Copy the clip URL, paste it into MediaForge, press Analyze, pick the quality and start the download.",
      },
      {
        q: "Does Streamable support password-protected clips?",
        a: "Some clips can be password protected or private. MediaForge only resolves public clips and will refuse anything that asks for a password or login.",
      },
      {
        q: "Why does my link say not available?",
        a: "Streamable deletes clips that have not been viewed for a long time, and the uploader may have removed it. MediaForge can only resolve clips Streamable still serves.",
      },
      {
        q: "Can I download the audio only?",
        a: "Yes. Use the Audio or Convert tab after the clip is analyzed to save M4A or MP3.",
      },
      {
        q: "Is MediaForge free for Streamable links?",
        a: "Yes — free, no account, no watermark and open source.",
      },
    ],
  },
  {
    slug: "rumble-video-downloader",
    platformId: "rumble",
    name: "Rumble",
    title: "Rumble Video Downloader — save public videos and replays",
    description:
      "Download public Rumble videos and livestream replays as MP4 or extract the audio as MP3. Paste a rumble.com link — free, no login, no ads on our side.",
    keywords: [
      "rumble downloader",
      "rumble video downloader",
      "download rumble video",
      "rumble to mp4",
      "rumble replay download",
      "save rumble video",
    ],
    badge: "Public Rumble videos and replays",
    headline: "Save a Rumble video or replay as a plain MP4.",
    subtitle:
      "Paste a rumble.com/v… link. MediaForge resolves the public video with yt-dlp, lists the quality tiers Rumble serves and downloads the one you choose — or its audio track.",
    stepsIntro:
      "Rumble pages embed their streams directly. MediaForge reads that embed and presents the renditions in one table.",
    steps: [
      {
        title: "Copy the video link",
        body: "Copy the address bar from the video page. Links look like rumble.com/v6abc12-title.html; channel and embed URLs are accepted too.",
      },
      {
        title: "Analyze the video",
        body: "The worker fetches the page, resolves the embedded stream with yt-dlp and lists each quality with codec and estimated size.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Rumble downloader",
    pointsHeading: "Straight from the source page.",
    pointsIntro:
      "Rumble's own download button appears only when the uploader enables it. MediaForge works from the public stream the page already serves.",
    points: [
      {
        title: "Multiple qualities",
        body: "Each rendition Rumble publishes is listed with real height and estimated size — no invented labels.",
      },
      {
        title: "Replays and long videos",
        body: "Livestream replays are treated like any other video; the hosted worker accepts up to 60 minutes and 2.5 GB per job, and self-hosters can raise both.",
      },
      {
        title: "Audio-only option",
        body: "Convert the soundtrack to MP3 or keep the original audio stream when you do not need the picture.",
      },
    ],
    faqs: [
      {
        q: "How do I download a Rumble video?",
        a: "Copy the public video URL, paste it into the MediaForge studio, press Analyze, choose a quality and download the MP4.",
      },
      {
        q: "Can I download Rumble livestream replays?",
        a: "Yes, when the replay is publicly playable. Live streams that are still in progress or require a subscription are refused.",
      },
      {
        q: "Are Rumble uploads watermarked?",
        a: "MediaForge never adds a watermark. Any marking in the file comes from the original upload.",
      },
      {
        q: "Why does a Rumble link fail?",
        a: "Deleted videos, private uploads, subscriber-only content and region blocks cannot be resolved anonymously. MediaForge reports the reason instead of retrying blindly.",
      },
      {
        q: "Is it free?",
        a: "Yes. No sign-up, no paywall, and the source is open for self-hosting.",
      },
    ],
  },
  {
    slug: "imgur-gif-downloader",
    platformId: "imgur",
    name: "Imgur",
    title: "Imgur GIF Downloader — save GIFV clips as MP4",
    description:
      "Paste an imgur.com or i.imgur.com link for a GIF or video post and save it as MP4 with sound. Free, no account, no extension, no ad wall.",
    keywords: [
      "imgur downloader",
      "imgur gif downloader",
      "download imgur gif",
      "imgur to mp4",
      "save imgur video",
      "i.imgur.com downloader",
    ],
    badge: "Imgur GIFV and video posts as MP4",
    headline: "Save an Imgur GIF as a real video file.",
    subtitle:
      "Paste an imgur.com or i.imgur.com link. Imgur stores “GIFs” as MP4/WebM clips — MediaForge resolves the post and hands you the MP4, with audio when the clip has it.",
    stepsIntro:
      "Imgur's GIFs are usually not GIFs at all. Here is what happens when you paste one.",
    steps: [
      {
        title: "Copy the Imgur link",
        body: "Copy the post URL (imgur.com/abc123) or the direct file URL (i.imgur.com/abc123.mp4). Both work, including links that end in .gifv or .gif.",
      },
      {
        title: "Analyze the link",
        body: "The worker resolves the post with yt-dlp and lists the video streams Imgur provides along with their resolution, codec and size.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Imgur downloader",
    pointsHeading: "GIFs that behave like videos.",
    pointsIntro:
      "Imgur's GIFV format is an MP4 loop. Saving it as a proper file makes it easy to keep, edit or embed — including the sound Imgur clips sometimes carry.",
    points: [
      {
        title: "MP4, not a huge GIF",
        body: "Downloading the MP4 gives you a smaller, sharper file than a re-encoded GIF and keeps the original frame rate.",
      },
      {
        title: "Sound preserved",
        body: "Clips that include audio keep it, because MediaForge downloads the stream rather than converting the animation to GIF.",
      },
      {
        title: "Static images are not supported",
        body: "MediaForge handles video streams. A plain JPEG or PNG image on Imgur is not a media stream — save those directly in your browser.",
      },
    ],
    faqs: [
      {
        q: "How do I download an Imgur GIF?",
        a: "Copy the Imgur post link or the i.imgur.com file URL, paste it into MediaForge, analyze and download the MP4 stream. The same file can be turned into a real GIF afterwards if you need one.",
      },
      {
        q: "Why does my Imgur link fail?",
        a: "Static images, deleted posts, NSFW posts that require a login and albums without a single video stream cannot be resolved. MediaForge handles single video or GIFV posts.",
      },
      {
        q: "Does it keep the audio?",
        a: "Yes, when the clip has an audio track. The audio-only tab also exposes it as M4A or MP3.",
      },
      {
        q: "Can I convert the MP4 to a GIF?",
        a: "Yes. Open the Convert tab and choose GIF; FFmpeg renders a short loop. GIFs are large, so this suits clips of a few seconds.",
      },
      {
        q: "Is the Imgur downloader free?",
        a: "Yes. No account, no watermark of ours, and open source.",
      },
    ],
  },
  {
    slug: "bandcamp-mp3-downloader",
    platformId: "bandcamp",
    name: "Bandcamp",
    title: "Bandcamp MP3 Downloader — save public tracks and previews",
    description:
      "Paste a public Bandcamp track or album link and convert the stream to MP3, M4A, WAV or FLAC. No account, no app. Buy the music if you keep it.",
    keywords: [
      "bandcamp downloader",
      "bandcamp to mp3",
      "bandcamp mp3 downloader",
      "download bandcamp track",
      "bandcamp preview download",
    ],
    badge: "Public Bandcamp streams, converted with FFmpeg",
    headline: "Turn a public Bandcamp stream into an audio file.",
    subtitle:
      "Paste a Bandcamp track or album URL. MediaForge reads the public stream Bandcamp serves to visitors and lets FFmpeg convert it to MP3, M4A, WAV or FLAC — for tracks that are free to stream.",
    stepsIntro:
      "Bandcamp is built to sell music, so its public streams are modest. MediaForge respects that and converts what the page exposes.",
    steps: [
      {
        title: "Copy the track or album link",
        body: "Copy the URL of a public track or album page, for example artist.bandcamp.com/track/title or artist.bandcamp.com/album/title.",
      },
      {
        title: "Analyze the page",
        body: "The worker resolves the page with yt-dlp and shows the audio stream it exposes, with its format, duration and estimated size.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Bandcamp downloader",
    pointsHeading: "For your own releases and free streams.",
    pointsIntro:
      "If you made the track, or the artist offers it for free, saving a listening copy should be simple. If you love it, buy it on Bandcamp — that is what supports the artist.",
    points: [
      {
        title: "MP3, FLAC, WAV or M4A",
        body: "Convert the streamed audio to whichever format your player or editing software prefers.",
      },
      {
        title: "Albums on one page",
        body: "Album pages expose the tracks they stream. Point MediaForge at the specific track URL you want, since one job downloads one media item.",
      },
      {
        title: "Paid-only tracks stay paid",
        body: "Tracks that only expose a short preview to visitors yield that preview. MediaForge cannot and does not unlock paid downloads.",
      },
    ],
    faqs: [
      {
        q: "Can I download a Bandcamp track as MP3?",
        a: "Yes, for public streams. Paste the track URL, analyze it, choose MP3 in the Convert tab and download. The result is an MP3 transcode of the streamed audio.",
      },
      {
        q: "Is the quality as good as buying it?",
        a: "No. Bandcamp's public stream is compressed; the artist's purchased download usually comes in lossless FLAC. Downloading the stream is not a substitute for buying.",
      },
      {
        q: "Why do I only get 30 seconds?",
        a: "Some tracks expose only a preview to non-purchasers. MediaForge downloads what the page serves and reports the real duration.",
      },
      {
        q: "Can I download my own Bandcamp releases?",
        a: "Yes, though artists also have the original files and the Bandcamp sales dashboard, which is faster for a full back catalogue.",
      },
      {
        q: "Is this legal?",
        a: "Download only tracks you made, tracks offered for free download, or content you have permission to save. MediaForge grants no licence.",
      },
    ],
  },
  {
    slug: "internet-archive-downloader",
    platformId: "archive",
    name: "Internet Archive",
    title: "Internet Archive Downloader — save public-domain films, audio and lectures",
    description:
      "Paste an archive.org item or direct file URL and download the original file, or convert it to MP4, MP3 or another format. Free, no login, public-domain friendly.",
    keywords: [
      "internet archive downloader",
      "archive.org downloader",
      "download archive.org video",
      "archive.org to mp4",
      "archive.org mp3",
      "public domain video downloader",
    ],
    badge: "Public-domain and CC media from archive.org",
    headline: "Pull a file from the Internet Archive, prepared for any player.",
    subtitle:
      "Paste an archive.org/details/… item or a direct file URL. MediaForge lists the file the item exposes and can convert it to MP4, MP3, WAV, FLAC or GIF so it plays anywhere.",
    stepsIntro:
      "The Archive hosts the original often in formats modern players dislike — Ogg, weird MPEG variants, huge masters. Conversion is where MediaForge helps most.",
    steps: [
      {
        title: "Copy the item or file URL",
        body: "Use the archive.org/details/<identifier> item page, or the direct download link (archive.org/download/<identifier>/<file>). Direct links are the most predictable.",
      },
      {
        title: "Analyze it",
        body: "The worker resolves the link with yt-dlp and lists the available streams with their container, codecs and size.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Internet Archive downloader",
    pointsHeading: "Public-domain media, ready for modern players.",
    pointsIntro:
      "Archive files can be large and encoded in older formats. A quick FFmpeg pass turns them into something your phone, TV or editor opens without complaint.",
    points: [
      {
        title: "Direct file links work",
        body: "Paste the direct archive.org/download/… URL for a film or recording and MediaForge treats it as the source, skipping the item page entirely.",
      },
      {
        title: "Convert to MP4 or MP3",
        body: "Old containers become standard MP4 (H.264 + AAC) or MP3 from the Convert tab, without installing a media suite.",
      },
      {
        title: "Larger files, fewer surprises",
        body: "The hosted worker accepts up to 2.5 GB and 60 minutes per job. Whole multi-hour collections need self-hosting with raised limits.",
      },
    ],
    faqs: [
      {
        q: "How do I download a movie from the Internet Archive?",
        a: "Open the item's details page, copy the direct file link from the download options (or the item URL), paste it into MediaForge and analyze. Pick the stream and download; convert to MP4 if your player cannot open the original format.",
      },
      {
        q: "Is archive.org content free to download?",
        a: "Most items are public domain, Creative Commons or otherwise openly licensed, but each item has its own rights statement. Check the licence on the item page before reusing.",
      },
      {
        q: "Why is my item URL failing?",
        a: "Items with dozens of files, or links to a collection page, do not resolve to one stream. Open the item, copy the direct file URL for the specific film or recording and paste that instead.",
      },
      {
        q: "Can I convert an Ogg or FLAC recording to MP3?",
        a: "Yes. FFmpeg converts between MP3, M4A, WAV, FLAC, MP4 and WebM on the worker.",
      },
      {
        q: "Is there a size limit?",
        a: "The hosted demo allows files up to 2.5 GB. Self-hosters set MAX_FILESIZE_MB and MAX_MEDIA_DURATION_SEC themselves.",
      },
    ],
  },
  {
    slug: "mixcloud-downloader",
    platformId: "mixcloud",
    name: "Mixcloud",
    title: "Mixcloud Downloader — save DJ sets and radio shows as audio",
    description:
      "Paste a public Mixcloud show link and save the audio as M4A, MP3, WAV or FLAC. Built for long DJ sets and radio shows — free, no login, no app.",
    keywords: [
      "mixcloud downloader",
      "mixcloud to mp3",
      "download mixcloud show",
      "mixcloud dj set download",
      "save mixcloud audio",
      "mixcloud podcast download",
    ],
    badge: "Public Mixcloud shows as audio",
    headline: "Download a Mixcloud set as an audio file you can play offline.",
    subtitle:
      "Paste a mixcloud.com/<artist>/<show>/ link. MediaForge resolves the public show with yt-dlp and lets FFmpeg convert it to MP3, M4A, WAV or FLAC — sets included, no account needed.",
    stepsIntro:
      "Mixcloud shows are audio-only and often over an hour. Two settings matter here: the hosted worker's 60-minute limit and the conversion format you pick.",
    steps: [
      {
        title: "Copy the show link",
        body: "Copy the address bar or share link from a public show, for example mixcloud.com/artist/show-name/.",
      },
      {
        title: "Analyze the show",
        body: "The worker resolves the page with yt-dlp and reports the audio stream, its duration and estimated size. If the show exceeds the hosted 60-minute limit, MediaForge says so before downloading.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Mixcloud downloader",
    pointsHeading: "Long-form audio, handled properly.",
    pointsIntro:
      "Mixcloud is built for full sets and radio episodes. MediaForge treats them as audio files, not as videos with a cover image.",
    points: [
      {
        title: "Audio-only pipeline",
        body: "No video track is downloaded or encoded, so the file is just the audio and the job finishes faster.",
      },
      {
        title: "MP3 for offline listening",
        body: "Convert long shows to MP3 or keep the original M4A; WAV and FLAC are there when you need uncompressed audio for editing.",
      },
      {
        title: "Duration limit is stated up front",
        body: "Shows longer than 60 minutes are refused on the hosted worker instead of failing halfway through. Self-hosters can raise MAX_MEDIA_DURATION_SEC.",
      },
    ],
    faqs: [
      {
        q: "How do I download a Mixcloud show?",
        a: "Copy the public show URL, paste it into MediaForge, press Analyze, choose the audio format and download.",
      },
      {
        q: "Why is my two-hour set refused?",
        a: "The hosted worker caps each job at 60 minutes of media. Run MediaForge yourself with a higher MAX_MEDIA_DURATION_SEC, or split the use case — MediaForge does not cut the source into segments for you.",
      },
      {
        q: "Can I get a Mixcloud show as MP3?",
        a: "Yes. MP3 is one of the conversion options alongside M4A, WAV and FLAC.",
      },
      {
        q: "Are Mixcloud shows free to download?",
        a: "Many shows are public streams, but the uploader may hold rights to the music. MediaForge does not grant licences; respect the artist and local law.",
      },
      {
        q: "Does MediaForge need my Mixcloud account?",
        a: "No. MediaForge does not sign in and only resolves shows that a logged-out visitor can play.",
      },
    ],
  },
  {
    slug: "odysee-video-downloader",
    platformId: "odysee",
    name: "Odysee",
    title: "Odysee Video Downloader — save public videos as MP4",
    description:
      "Paste an odysee.com link and download the public video as MP4 at the quality the creator uploaded. Free, no account, no extension, no ads.",
    keywords: [
      "odysee downloader",
      "odysee video downloader",
      "download odysee video",
      "odysee to mp4",
      "save odysee video",
      "lbry video downloader",
    ],
    badge: "Public Odysee videos, resolved with yt-dlp",
    headline: "Save an Odysee video as a standard MP4.",
    subtitle:
      "Paste an odysee.com/… link. MediaForge resolves the public claim through yt-dlp, lists the streams the creator published and downloads the one you choose — or its audio.",
    stepsIntro:
      "Odysee links carry a claim name and a short id. Paste the full URL from the address bar and MediaForge resolves the stream behind it.",
    steps: [
      {
        title: "Copy the video link",
        body: "Copy the address bar from the video page, for example odysee.com/@channel:1/video-title:2. Share links and lbry.tv redirects are followed too.",
      },
      {
        title: "Analyze the video",
        body: "The worker resolves the claim with yt-dlp and lists the available streams with resolution, codec and estimated size.",
      },
      GENERIC_LAST_STEP,
    ],
    pointsEyebrow: "Why this Odysee downloader",
    pointsHeading: "A direct copy, without a crypto wallet.",
    pointsIntro:
      "Odysee is built on LBRY, which has its own desktop app and wallet. If all you want is a file, the browser studio is simpler.",
    points: [
      {
        title: "Streams as the creator uploaded",
        body: "The table shows the original resolutions the video exposes, including 1080p and higher where the uploader offered them.",
      },
      {
        title: "Standard container",
        body: "Videos are muxed into MP4 (or MKV when codecs require it) so they play in browsers, editors and TVs.",
      },
      {
        title: "No wallet, no sign-in",
        body: "MediaForge resolves only public videos and never touches your LBRY account, keys or wallet.",
      },
    ],
    faqs: [
      {
        q: "How do I download an Odysee video?",
        a: "Copy the public video URL, paste it into the MediaForge studio, press Analyze, pick a stream and start the download.",
      },
      {
        q: "Do I need an Odysee or LBRY account?",
        a: "Not for public videos. MediaForge resolves them anonymously with yt-dlp and does not sign in to Odysee.",
      },
      {
        q: "Why does an Odysee link fail?",
        a: "Removed claims, private or paid videos and links that are not a video claim (for example a channel page) cannot be resolved to a stream.",
      },
      {
        q: "Can I convert the audio to MP3?",
        a: "Yes — use the Audio tab for M4A or the Convert tab for MP3, WAV or FLAC.",
      },
      {
        q: "Is it free?",
        a: "Yes, with no account and no watermark. MediaForge is open source and self-hostable.",
      },
    ],
  },
];

export function getDownloaderPage(slug: string): DownloaderPage | undefined {
  return DOWNLOADER_PAGES.find((page) => page.slug === slug);
}
