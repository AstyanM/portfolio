import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import type { Lang } from '@/i18n/ui';
import { getTagLabel, getTagGroup } from '@/lib/tags';
import { getContextLabel } from '@/lib/contexts';
import type { ProjectEntry } from '@/lib/projects';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length === maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] =
          last.length > maxCharsPerLine - 1
            ? `${last.slice(0, maxCharsPerLine - 1).trimEnd()}…`
            : `${last}…`;
        return lines;
      }
      current = word;
    }
  }

  if (current) {
    if (lines.length < maxLines) {
      lines.push(current);
    } else {
      const last = lines[maxLines - 1];
      lines[maxLines - 1] =
        last.length > maxCharsPerLine - 1
          ? `${last.slice(0, maxCharsPerLine - 1).trimEnd()}…`
          : `${last}…`;
    }
  }

  return lines;
}

function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

function buildOgSvg(project: ProjectEntry, lang: Lang): string {
  const { title, cardDescription, description, tags, impact, year, context } = project.data;
  const font = "'Segoe UI', 'DejaVu Sans', 'Liberation Sans', 'Noto Sans', sans-serif";

  const isLongTitle = title.length > 34;
  const titleFontSize = isLongTitle ? 44 : 52;
  const titleLineHeight = isLongTitle ? 54 : 62;
  const titleMaxChars = isLongTitle ? 40 : 33;
  const titleLines = wrapText(title, titleMaxChars, 2);

  const subtitleText = cardDescription || description || '';
  const subtitleLines = wrapText(subtitleText, 72, 2);
  const subtitleStartY = titleLines.length === 2 ? 298 : 252;

  // Top-right badge (context + year)
  const badgeParts: string[] = [];
  if (context) badgeParts.push(getContextLabel(context, lang));
  if (year) badgeParts.push(String(year));
  const topRightBadge = badgeParts.join('  ·  ');
  const topRightWidth = Math.max(90, topRightBadge.length * 9.5 + 34);

  // Impact cards (up to 3)
  const metrics = (impact ?? []).slice(0, 3);
  const metricGap = 18;
  const contentWidth = 1072; // 1200 - 2*64
  const metricWidth =
    metrics.length > 0
      ? Math.floor((contentWidth - metricGap * (metrics.length - 1)) / metrics.length)
      : 0;
  const metricY = 398;

  const metricsSvg = metrics
    .map((m, idx) => {
      const x = 64 + idx * (metricWidth + metricGap);
      const maxLabelChars = metrics.length === 3 ? 34 : metrics.length === 2 ? 52 : 85;
      const labelLines = wrapText(m.label, maxLabelChars, 2);
      const labelSvg = labelLines
        .map(
          (line, lineIdx) =>
            `<text x="22" y="${67 + lineIdx * 20}" font-family="${font}" font-size="15" font-weight="500" fill="#A8A29E">${escapeXml(line)}</text>`
        )
        .join('\n          ');
      return `
        <g transform="translate(${x}, ${metricY})">
          <rect width="${metricWidth}" height="104" rx="14" fill="#1C1917" stroke="#292524" stroke-width="1.5" />
          <text x="22" y="40" font-family="${font}" font-size="28" font-weight="700" fill="#FBBF24">${escapeXml(truncate(m.value, 18))}</text>
          ${labelSvg}
        </g>`;
    })
    .join('');

  // Tag pills at bottom left
  let tagX = 64;
  const tagsSvg = tags
    .slice(0, 4)
    .map((tag) => {
      const label = getTagLabel(tag, lang);
      const isTech = getTagGroup(tag) === 'tech';
      const pillW = Math.round(label.length * 8.6 + 28);
      const currentX = tagX;
      tagX += pillW + 10;
      const fill = isTech ? 'rgba(217, 119, 6, 0.16)' : '#1C1917';
      const stroke = isTech ? 'rgba(251, 191, 36, 0.35)' : '#292524';
      const textFill = isTech ? '#FBBF24' : '#D6D3D1';
      return `
        <g transform="translate(${currentX}, 540)">
          <rect width="${pillW}" height="34" rx="17" fill="${fill}" stroke="${stroke}" stroke-width="1.2" />
          <text x="${pillW / 2}" y="22" text-anchor="middle" font-family="${font}" font-size="15" font-weight="600" fill="${textFill}">${escapeXml(label)}</text>
        </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="amberGlow" cx="85%" cy="15%" r="55%">
      <stop offset="0%" stop-color="#D97706" stop-opacity="0.22" />
      <stop offset="60%" stop-color="#D97706" stop-opacity="0.05" />
      <stop offset="100%" stop-color="#0C0A09" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="accentBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#D97706" />
      <stop offset="100%" stop-color="#FBBF24" />
    </linearGradient>
  </defs>

  <!-- Base background -->
  <rect width="1200" height="630" fill="#0C0A09" />
  <rect width="1200" height="630" fill="url(#amberGlow)" />

  <!-- Subtle outer frame -->
  <rect x="24" y="24" width="1152" height="582" rx="22" fill="none" stroke="#292524" stroke-width="1.5" />

  <!-- Top bar -->
  <g transform="translate(64, 58)">
    <rect width="52" height="40" rx="10" fill="#FCFAF7" />
    <text x="26" y="27" text-anchor="middle" font-family="${font}" font-size="20" font-weight="800" fill="#0C0A09">AM</text>
    <text x="68" y="26" font-family="${font}" font-size="20" font-weight="600" fill="#FAFAF9">Astyan Martin</text>
    <text x="212" y="26" font-family="${font}" font-size="18" font-weight="400" fill="#78716C">·  Portfolio</text>
  </g>

  ${
    topRightBadge
      ? `<g transform="translate(${1136 - topRightWidth}, 60)">
          <rect width="${topRightWidth}" height="36" rx="18" fill="#1C1917" stroke="#292524" stroke-width="1.2" />
          <text x="${topRightWidth / 2}" y="23" text-anchor="middle" font-family="${font}" font-size="15" font-weight="600" fill="#D6D3D1">${escapeXml(topRightBadge)}</text>
        </g>`
      : ''
  }

  <!-- Accent line -->
  <rect x="64" y="138" width="76" height="4" rx="2" fill="url(#accentBar)" />

  <!-- Title -->
  ${titleLines
    .map(
      (line, idx) =>
        `<text x="64" y="${198 + idx * titleLineHeight}" font-family="${font}" font-size="${titleFontSize}" font-weight="700" fill="#FAFAF9">${escapeXml(line)}</text>`
    )
    .join('\n  ')}

  <!-- Subtitle -->
  ${subtitleLines
    .map(
      (line, idx) =>
        `<text x="64" y="${subtitleStartY + idx * 34}" font-family="${font}" font-size="22" font-weight="400" fill="#A8A29E">${escapeXml(line)}</text>`
    )
    .join('\n  ')}

  <!-- Impact metrics -->
  ${metricsSvg}

  <!-- Footer divider -->
  <line x1="64" y1="522" x2="1136" y2="522" stroke="#292524" stroke-width="1" />

  <!-- Tags -->
  ${tagsSvg}

  <!-- Domain -->
  <text x="1136" y="563" text-anchor="end" font-family="${font}" font-size="16" font-weight="500" fill="#78716C">astyanm.github.io/portfolio</text>
</svg>`;
}

export const getStaticPaths: GetStaticPaths = async () => {
  const projects = await getCollection('projects', ({ data }) => !data.draft);
  return projects.map((project) => ({
    params: {
      lang: project.data.lang,
      slug: project.slug.split('/')[1] ?? project.slug,
    },
    props: { project },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const project = props.project as ProjectEntry;
  const lang = project.data.lang as Lang;
  const svg = buildOgSvg(project, lang);
  const pngBuffer = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

  return new Response(new Uint8Array(pngBuffer), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
