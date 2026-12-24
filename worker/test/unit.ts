import assert from 'node:assert/strict';
import { isPublicIp } from '../src/urlGuard.js';
import { parseProgressLine, mapYtDlpError, buildAnalysis } from '../src/ytdlp.js';
import { sanitizeFilename } from '../src/jobs.js';
import { findPlatform } from '../src/platforms.js';
import { mapScrapeCreatorsPost } from '../src/instagramFallback.js';

let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

check('blocks loopback, private, link-local and metadata addresses', () => {
  for (const ip of ['127.0.0.1', '10.0.0.5', '172.16.4.2', '192.168.1.1', '169.254.169.254', '100.64.1.1', '0.0.0.0', '224.0.0.1', '::1', 'fc00::1', 'fe80::1', '::ffff:127.0.0.1']) {
    assert.equal(isPublicIp(ip), false, ip);
  }
});

check('allows public addresses', () => {
  for (const ip of ['8.8.8.8', '1.1.1.1', '93.184.216.34', '2606:4700:4700::1111']) {
    assert.equal(isPublicIp(ip), true, ip);
  }
});

check('parses yt-dlp progress lines with and without prefix', () => {
  const plain = parseProgressLine(' 26.5%|16406703|61878609|NA|3290000|13');
  assert.equal(plain?.percent, 26.5);
  assert.equal(plain?.totalBytes, 61878609);
  const prefixed = parseProgressLine('download:100.0%|1024|1024|NA|NA|0');
  assert.equal(prefixed?.percent, 100);
  assert.equal(parseProgressLine('some unrelated log line'), null);
});

check('sanitises filenames for Content-Disposition', () => {
  assert.equal(sanitizeFilename('a/b\\c:d*e?"f<g>h|i'), 'a b c d e f g h i');
  assert.equal(sanitizeFilename('   '), 'media');
  assert.ok(sanitizeFilename('x'.repeat(400)).length <= 110);
});

check('allow-lists Instagram and Facebook with official embeds', () => {
  const ig = findPlatform('www.instagram.com');
  assert.equal(ig?.id, 'instagram');
  assert.equal(ig?.embed?.(new URL('https://www.instagram.com/reel/De6vqoioym6/?igsh=abc')), 'https://www.instagram.com/reel/De6vqoioym6/embed/');
  assert.equal(ig?.embed?.(new URL('https://www.instagram.com/p/C4_gii7OCYl/')), 'https://www.instagram.com/p/C4_gii7OCYl/embed/');
  assert.equal(findPlatform('instagr.am')?.id, 'instagram');
  assert.equal(findPlatform('m.facebook.com')?.id, 'facebook');
  assert.equal(findPlatform('fb.watch')?.id, 'facebook');
  const fb = findPlatform('www.facebook.com');
  assert.ok(fb?.embed?.(new URL('https://www.facebook.com/watch/?v=10153231379946729'))?.startsWith('https://www.facebook.com/plugins/video.php?href='));
  assert.equal(findPlatform('example.com'), null);
});

check('maps Instagram/Facebook extractor failures to specific codes', () => {
  assert.equal(mapYtDlpError('ERROR: Requested content is not available, rate-limit reached or login required.').code, 'RATE_LIMITED_UPSTREAM');
  assert.equal(mapYtDlpError('ERROR: [Instagram] De6vqoioym6: Requested content is not available').code, 'LOGIN_REQUIRED');
  assert.equal(mapYtDlpError('ERROR: [facebook] This video is only available to registered users').code, 'LOGIN_REQUIRED');
  assert.equal(mapYtDlpError('ERROR: [Instagram] Empty media response').code, 'LOGIN_REQUIRED');
});

check('maps a ScrapeCreators post into a yt-dlp-shaped Instagram analysis', () => {
  const payload = {
    success: true,
    data: {
      xdt_shortcode_media: {
        __typename: 'XDTGraphVideo',
        shortcode: 'De6vqoioym6',
        display_url: 'https://scontent.cdninstagram.com/thumb.jpg',
        video_url: 'https://scontent.cdninstagram.com/video.mp4',
        video_duration: 71.1,
        dimensions: { width: 1080, height: 1920 },
        owner: { username: 'heydominik' },
        edge_media_to_caption: { edges: [{ node: { text: 'These 7 settings can increase your views' } }] },
        video_play_count: 4651,
      },
    },
  };
  const info = mapScrapeCreatorsPost(payload);
  assert.ok(info);
  assert.equal(info?.duration, 71.1);
  assert.equal(info?.uploader, 'heydominik');
  assert.equal(info?.formats.length, 1);
  assert.equal(info?.__directVideoUrl, 'https://scontent.cdninstagram.com/video.mp4');
  const platform = findPlatform('www.instagram.com');
  assert.ok(platform);
  const built = buildAnalysis(info!, 'https://www.instagram.com/reel/De6vqoioym6/', platform!);
  assert.equal(built.dto.platform.id, 'instagram');
  assert.equal(built.dto.durationSec, 71);
  assert.equal(built.dto.video.length, 1);
  assert.equal(built.dto.video[0].height, 1920);
  assert.equal(built.record.downloadUrl, 'https://scontent.cdninstagram.com/video.mp4');
  assert.equal(built.record.options.get(built.dto.video[0].id)?.selector, 'best');
  assert.equal(mapScrapeCreatorsPost({ success: true, data: {} }), null);
});

console.log(`\n${passed} unit checks passed`);
