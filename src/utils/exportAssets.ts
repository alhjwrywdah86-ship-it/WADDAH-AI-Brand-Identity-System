import JSZip from 'jszip';

const OBJECT_URL_REVOKE_DELAY_MS = 60_000;
const LINK_REMOVE_DELAY_MS = 500;
const FONT_WAIT_TIMEOUT_MS = 400;

export const PNG_MAGIC_BYTES = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
export const ZIP_MAGIC_BYTES = [0x50, 0x4b, 0x03, 0x04] as const;

export interface DownloadOutcome {
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  autoTriggered: boolean;
}

export function hasPngSignature(bytes: Uint8Array): boolean {
  if (bytes.length < PNG_MAGIC_BYTES.length) return false;
  return PNG_MAGIC_BYTES.every((b, idx) => bytes[idx] === b);
}

export function hasZipSignature(bytes: Uint8Array): boolean {
  if (bytes.length < ZIP_MAGIC_BYTES.length) return false;
  return ZIP_MAGIC_BYTES.every((b, idx) => bytes[idx] === b);
}

export function sanitizeDownloadFilename(name: string, fallbackExt: string): string {
  const safeExt = fallbackExt.replace(/^\.+/, '').toLowerCase() || 'bin';
  const trimmed = name.trim().replace(/@(\d+x)/gi, '-$1');
  const extSuffix = `.${safeExt}`;
  const hasMatchingExt = trimmed.toLowerCase().endsWith(extSuffix);
  const rawStem = hasMatchingExt ? trimmed.slice(0, -extSuffix.length) : trimmed;
  const cleanStem = rawStem
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '');
  if (!cleanStem) return `waddah-ai-asset.${safeExt}`;
  return `${cleanStem}.${safeExt}`;
}

export function buildPngFilename(svgFilename: string, width: number, height: number): string {
  const base = svgFilename.replace(/\.svg$/i, '');
  const raw = `${base}-${Math.round(width)}x${Math.round(height)}.png`;
  return sanitizeDownloadFilename(raw, 'png');
}

export function ensureSvgDimensions(svgContent: string, width: number, height: number): string {
  const safeW = Math.max(1, Math.round(width));
  const safeH = Math.max(1, Math.round(height));
  return svgContent.replace(/<svg\b([^>]*)>/i, (full, attrs: string) => {
    let nextAttrs = attrs;
    if (!/\bxmlns\s*=/i.test(nextAttrs)) {
      nextAttrs += ' xmlns="http://www.w3.org/2000/svg"';
    }
    if (!/\bwidth\s*=/i.test(nextAttrs)) {
      nextAttrs += ` width="${safeW}"`;
    } else {
      nextAttrs = nextAttrs.replace(/\bwidth\s*=\s*["'][^"']*["']/i, `width="${safeW}"`);
    }
    if (!/\bheight\s*=/i.test(nextAttrs)) {
      nextAttrs += ` height="${safeH}"`;
    } else {
      nextAttrs = nextAttrs.replace(/\bheight\s*=\s*["'][^"']*["']/i, `height="${safeH}"`);
    }
    return `<svg${nextAttrs}>`;
  });
}

function scheduleRevoke(url: string, delayMs = OBJECT_URL_REVOKE_DELAY_MS): void {
  window.setTimeout(() => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore revoke errors
    }
  }, delayMs);
}

async function waitForFontsIfNeeded(svgContent: string): Promise<void> {
  if (!/<text\b/i.test(svgContent)) return;
  if (!document.fonts || !document.fonts.ready) return;
  await Promise.race([
    document.fonts.ready.catch(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, FONT_WAIT_TIMEOUT_MS)),
  ]);
}

function dataUrlToPngBlob(dataUrl: string): Blob {
  const match = dataUrl.match(/^data:image\/png;base64,(.+)$/i);
  if (!match) {
    throw new Error('Invalid PNG data URL');
  }
  const binary = window.atob(match[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'image/png' });
}

async function verifyPngBlob(blob: Blob): Promise<void> {
  if (blob.size < 24) {
    throw new Error('Generated PNG blob is empty or truncated');
  }
  const header = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  if (!hasPngSignature(header)) {
    throw new Error('Generated blob does not have a valid PNG signature');
  }
}

async function verifyZipBlob(blob: Blob): Promise<void> {
  if (blob.size < 22) {
    throw new Error('Generated ZIP blob is empty or truncated');
  }
  const header = new Uint8Array(await blob.slice(0, 4).arrayBuffer());
  if (!hasZipSignature(header)) {
    throw new Error('Generated blob does not have a valid ZIP signature');
  }
}

function triggerDownload(url: string, filename: string): boolean {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  try {
    link.click();
    return true;
  } finally {
    window.setTimeout(() => {
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
    }, LINK_REMOVE_DELAY_MS);
  }
}

export async function downloadSvgFile(
  path: string,
  filename: string,
  keepAliveUrl = false
): Promise<DownloadOutcome> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Unable to read asset: ${filename}`);
  }
  const svgText = await response.text();
  if (!/<svg\b/i.test(svgText)) {
    throw new Error(`Fetched content is not a valid SVG: ${filename}`);
  }
  const safeName = sanitizeDownloadFilename(filename, 'svg');
  const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const autoTriggered = triggerDownload(url, safeName);
  if (!keepAliveUrl) {
    scheduleRevoke(url);
  }
  return { filename: safeName, url, size: blob.size, mimeType: blob.type, autoTriggered };
}

export async function downloadDirectFile(
  path: string,
  filename: string,
  expectedKind?: 'png' | 'zip',
  keepAliveUrl = false
): Promise<DownloadOutcome> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Unable to read asset: ${filename}`);
  }
  const rawBlob = await response.blob();
  if (rawBlob.size === 0) {
    throw new Error(`Downloaded asset is empty: ${filename}`);
  }

  let finalBlob = rawBlob;
  let ext = filename.split('.').pop()?.toLowerCase() || 'bin';
  if (expectedKind === 'png' || ext === 'png') {
    ext = 'png';
    if (rawBlob.type !== 'image/png') {
      finalBlob = new Blob([rawBlob], { type: 'image/png' });
    }
    await verifyPngBlob(finalBlob);
  } else if (expectedKind === 'zip' || ext === 'zip') {
    ext = 'zip';
    await verifyZipBlob(finalBlob);
  }

  const safeName = sanitizeDownloadFilename(filename, ext);
  const url = URL.createObjectURL(finalBlob);
  const autoTriggered = triggerDownload(url, safeName);
  if (!keepAliveUrl) {
    scheduleRevoke(url);
  }
  return {
    filename: safeName,
    url,
    size: finalBlob.size,
    mimeType: finalBlob.type || 'application/octet-stream',
    autoTriggered,
  };
}

export function downloadSvgString(
  svgContent: string,
  filename: string,
  keepAliveUrl = false
): DownloadOutcome {
  if (!/<svg\b/i.test(svgContent)) {
    throw new Error(`Invalid SVG markup: ${filename}`);
  }
  const safeName = sanitizeDownloadFilename(filename, 'svg');
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const autoTriggered = triggerDownload(url, safeName);
  if (!keepAliveUrl) {
    scheduleRevoke(url);
  }
  return { filename: safeName, url, size: blob.size, mimeType: blob.type, autoTriggered };
}

export async function downloadSvgStringAsPng(
  svgContent: string,
  filename: string,
  width: number,
  height: number,
  scale = 1,
  transparentBg = false,
  fallbackBg = '#080D16',
  keepAliveUrl = false
): Promise<DownloadOutcome> {
  if (!/<svg\b/i.test(svgContent)) {
    throw new Error(`Invalid SVG markup: ${filename}`);
  }

  await waitForFontsIfNeeded(svgContent);

  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));
  const sizedSvg = ensureSvgDimensions(svgContent, targetWidth, targetHeight);
  const svgBlob = new Blob([sizedSvg], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to decode SVG into image'));
      img.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }

    if (!transparentBg) {
      ctx.fillStyle = fallbackBg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    let pngBlob: Blob | null = await new Promise<Blob | null>((resolve) => {
      try {
        canvas.toBlob(resolve, 'image/png', 1.0);
      } catch {
        resolve(null);
      }
    });

    if (!pngBlob) {
      const dataUrl = canvas.toDataURL('image/png');
      pngBlob = dataUrlToPngBlob(dataUrl);
    }

    if (pngBlob.type !== 'image/png') {
      pngBlob = new Blob([pngBlob], { type: 'image/png' });
    }

    await verifyPngBlob(pngBlob);

    const pngName = filename.toLowerCase().endsWith('.png')
      ? sanitizeDownloadFilename(filename, 'png')
      : buildPngFilename(filename, targetWidth, targetHeight);
    const pngUrl = URL.createObjectURL(pngBlob);
    const autoTriggered = triggerDownload(pngUrl, pngName);
    if (!keepAliveUrl) {
      scheduleRevoke(pngUrl);
    }
    return {
      filename: pngName,
      url: pngUrl,
      size: pngBlob.size,
      mimeType: 'image/png',
      autoTriggered,
    };
  } finally {
    // Allow brief window after drawImage on mobile WebViews
    scheduleRevoke(svgUrl, 2_000);
  }
}

export async function downloadSvgAsPng(
  path: string,
  svgFilename: string,
  width: number,
  height: number,
  scale = 2,
  transparentBg = true,
  fallbackBg = '#080D16',
  keepAliveUrl = false
): Promise<DownloadOutcome> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Unable to read asset: ${svgFilename}`);
  }
  const svgText = await response.text();
  if (!/<svg\b/i.test(svgText)) {
    throw new Error(`Fetched asset is not valid SVG: ${svgFilename}`);
  }
  const pngFilename = buildPngFilename(svgFilename, width * scale, height * scale);
  return downloadSvgStringAsPng(
    svgText,
    pngFilename,
    width,
    height,
    scale,
    transparentBg,
    fallbackBg,
    keepAliveUrl
  );
}

export interface ZipManifestEntry {
  path: string;
  zipPath: string;
}

export interface ZipDownloadOutcome extends DownloadOutcome {
  total: number;
}

export async function downloadBrandKitZip(
  entries: ZipManifestEntry[],
  zipFilename: string,
  onProgress?: (loaded: number, total: number) => void,
  keepAliveUrl = false
): Promise<ZipDownloadOutcome> {
  const zip = new JSZip();
  let loaded = 0;

  for (const entry of entries) {
    const response = await fetch(entry.path);
    if (!response.ok) {
      throw new Error(`Missing file: ${entry.path}`);
    }
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength === 0) {
      throw new Error(`Empty file: ${entry.path}`);
    }
    zip.file(entry.zipPath, buffer);
    loaded += 1;
    if (onProgress) onProgress(loaded, entries.length);
  }

  const readme = [
    'WADDAH AI — Official Brand Identity Assets Kit (Phase 01 & Phase 02)',
    'AI & DIGITAL INNOVATION',
    'Arabic Slogan: نصنع حلولاً ذكية تصنع الفرق.',
    'English Positioning: Building Intelligent Solutions That Make a Difference.',
    'Founder & CEO: Waddah Al-Zulil',
    '',
    'Official Color System:',
    '- Charcoal Black: #080D16',
    '- Premium Gold:   #E8B84A',
    '- Deep Tech Blue: #123D63',
    '- Crisp White:    #F5F7FA',
    '',
    'Folders Included:',
    '- core-svg/      : 13 original vector master SVG files (unchanged Phase 01)',
    '- marketing-svg/ : 10 social profile, covers, intro cards, founder cards & reusable templates',
    '- png/           : 10 ready-to-use anti-aliased RGBA PNG logo marks, avatars & icons',
    '',
    `Total Files Packed: ${loaded}`,
  ].join('\n');

  zip.file('README.txt', readme);

  const rawBlob = await zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
  await verifyZipBlob(rawBlob);

  const safeName = sanitizeDownloadFilename(zipFilename, 'zip');
  const url = URL.createObjectURL(rawBlob);
  const autoTriggered = triggerDownload(url, safeName);
  if (!keepAliveUrl) {
    scheduleRevoke(url);
  }
  return {
    filename: safeName,
    url,
    size: rawBlob.size,
    mimeType: 'application/zip',
    autoTriggered,
    total: loaded,
  };
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
