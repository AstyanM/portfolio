import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const PUBLIC_DIR = path.resolve('public');
const BASE_PATH = '/portfolio';

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

// Strict Linux/GitHub Pages check: exact byte match (case-sensitive + Unicode NFC/NFD exact)
function existsExact(rootDir, relPath) {
  const segments = relPath.split('/').filter(Boolean);
  let cur = rootDir;
  for (const seg of segments) {
    if (!fs.existsSync(cur) || !fs.statSync(cur).isDirectory()) {
      return { exists: false, reason: 'parent-not-found', segment: seg };
    }
    const entries = fs.readdirSync(cur);
    if (entries.includes(seg)) {
      cur = path.join(cur, seg);
      continue;
    }
    const unicodeMatch = entries.find((e) => e.normalize('NFC') === seg.normalize('NFC'));
    if (unicodeMatch) {
      return {
        exists: false,
        reason: 'unicode-normalization-mismatch',
        requested: seg,
        actual: unicodeMatch,
      };
    }
    const caseMatch = entries.find((e) => e.toLowerCase() === seg.toLowerCase());
    if (caseMatch) {
      return {
        exists: false,
        reason: 'case-mismatch',
        requested: seg,
        actual: caseMatch,
      };
    }
    return { exists: false, reason: 'not-found', segment: seg };
  }
  return { exists: true, isDir: fs.statSync(cur).isDirectory() };
}

if (!fs.existsSync(DIST_DIR)) {
  console.error('[verify-dist] Error: dist/ directory does not exist. Run "npm run build" first.');
  process.exit(1);
}

const errors = [];

// 1. Check all internal href/src references and og:image meta tags in built HTML files
const htmlFiles = walk(DIST_DIR).filter((f) => f.endsWith('.html'));
const attrRegex = /(?:href|src)="([^"]+)"/g;
const ogImgRegex = /property="og:image"\s+content="https:\/\/astyanm\.github\.io(\/[^"]+)"/g;

for (const htmlFile of htmlFiles) {
  const html = fs.readFileSync(htmlFile, 'utf8');
  let ogMatch;
  while ((ogMatch = ogImgRegex.exec(html)) !== null) {
    const rawOg = ogMatch[1];
    if (!rawOg.startsWith(`${BASE_PATH}/`)) {
      errors.push(`${path.relative(DIST_DIR, htmlFile)}: og:image missing "${BASE_PATH}/" prefix: "${rawOg}"`);
      continue;
    }
    const ogRel = rawOg.slice(BASE_PATH.length);
    const ogCheck = existsExact(DIST_DIR, ogRel);
    if (!ogCheck.exists) {
      errors.push(`${path.relative(DIST_DIR, htmlFile)}: broken og:image "${rawOg}"`);
    }
  }
  let match;
  while ((match = attrRegex.exec(html)) !== null) {
    const raw = match[1];
    if (
      raw.startsWith('http://') ||
      raw.startsWith('https://') ||
      raw.startsWith('#') ||
      raw.startsWith('mailto:') ||
      raw.startsWith('tel:') ||
      raw.startsWith('data:') ||
      raw.startsWith('javascript:')
    ) {
      continue;
    }

    const clean = raw.split('#')[0].split('?')[0];
    if (!clean.startsWith('/')) continue;

    let decoded;
    try {
      decoded = decodeURIComponent(clean);
    } catch {
      errors.push(`${path.relative(DIST_DIR, htmlFile)}: malformed percent-encoding in "${raw}"`);
      continue;
    }

    if (decoded !== BASE_PATH && !decoded.startsWith(`${BASE_PATH}/`)) {
      errors.push(
        `${path.relative(DIST_DIR, htmlFile)}: missing "${BASE_PATH}" base prefix on "${raw}"`
      );
      continue;
    }

    let rel = decoded.slice(BASE_PATH.length);
    if (rel === '' || rel === '/') rel = '/index.html';

    let check = existsExact(DIST_DIR, rel);
    if (check.exists && check.isDir) {
      check = existsExact(DIST_DIR, `${rel.replace(/\/$/, '')}/index.html`);
    } else if (!check.exists && check.reason === 'not-found' && !path.extname(rel)) {
      const idxCheck = existsExact(DIST_DIR, `${rel.replace(/\/$/, '')}/index.html`);
      if (idxCheck.exists) check = idxCheck;
    }

    if (!check.exists) {
      const details =
        check.reason === 'unicode-normalization-mismatch'
          ? `Unicode NFC/NFD mismatch (requested "${check.requested}", on disk "${check.actual}")`
          : check.reason === 'case-mismatch'
            ? `Case mismatch (requested "${check.requested}", on disk "${check.actual}")`
            : `Not found (missing "${check.segment}")`;
      errors.push(`${path.relative(DIST_DIR, htmlFile)}: broken link "${raw}" — ${details}`);
    }
  }
}

// 2. Ensure public/ contains only ASCII filenames to avoid macOS NFD / GitHub Pages issues
for (const file of walk(PUBLIC_DIR)) {
  const rel = path.relative(PUBLIC_DIR, file).replace(/\\/g, '/');
  if (/[^\x20-\x7E]/.test(rel)) {
    errors.push(`public/${rel}: non-ASCII filename detected (use ASCII-only paths in public/)`);
  }
}

// 3. Validate RSS feed output
const rssPath = path.join(DIST_DIR, 'rss.xml');
if (!fs.existsSync(rssPath)) {
  errors.push('dist/rss.xml: missing RSS feed');
} else {
  const rss = fs.readFileSync(rssPath, 'utf8');
  if (!rss.includes('<pubDate>')) {
    errors.push('dist/rss.xml: missing <pubDate> entries');
  }
  if (!rss.includes(`${BASE_PATH}/`)) {
    errors.push(`dist/rss.xml: missing "${BASE_PATH}/" base path in feed links`);
  }
}

if (errors.length > 0) {
  console.error(`[verify-dist] FAILED with ${errors.length} issue(s):\n`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[verify-dist] OK — verified ${htmlFiles.length} HTML files, public/ ASCII filenames, and rss.xml (0 broken links).`
);
