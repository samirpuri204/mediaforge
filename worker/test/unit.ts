import assert from 'node:assert/strict';
import { isPublicIp } from '../src/urlGuard.js';
import { parseProgressLine } from '../src/ytdlp.js';
import { sanitizeFilename } from '../src/jobs.js';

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

console.log(`\n${passed} unit checks passed`);
