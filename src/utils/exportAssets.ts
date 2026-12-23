import JSZip from 'jszip';

export async function downloadSvgFile(path: string, filename: string): Promise<void> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Unable to read asset: ${filename}`);
  }
  const svgText = await response.text();
  const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadDirectFile(path: string, filename: string): Promise<void> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Unable to read asset: ${filename}`);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSvgString(svgContent: string, filename: string): void {
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadSvgStringAsPng(
  svgContent: string,
  filename: string,
  width: number,
  height: number,
  scale = 1,
  transparentBg = false,
  fallbackBg = '#080D16'
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to render SVG into image'));
      img.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }

    if (!transparentBg) {
      ctx.fillStyle = fallbackBg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png', 1.0)
    );
    if (!pngBlob) {
      throw new Error('PNG encoding failed');
    }

    const pngName = filename.replace(/\.svg$/i, '.png');
    const pngUrl = URL.createObjectURL(pngBlob);
    triggerDownload(pngUrl, pngName);
    setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export async function downloadSvgAsPng(
  path: string,
  svgFilename: string,
  width: number,
  height: number,
  scale = 2,
  transparentBg = true,
  fallbackBg = '#080D16'
): Promise<void> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Unable to read asset: ${svgFilename}`);
  }
  const svgText = await response.text();
  const pngFilename = svgFilename.replace(/\.svg$/i, `@${scale}x.svg`);
  await downloadSvgStringAsPng(svgText, pngFilename, width, height, scale, transparentBg, fallbackBg);
}

export interface ZipManifestEntry {
  path: string;
  zipPath: string;
}

export async function downloadBrandKitZip(
  entries: ZipManifestEntry[],
  zipFilename: string,
  onProgress?: (loaded: number, total: number) => void
): Promise<number> {
  const zip = new JSZip();
  let loaded = 0;

  for (const entry of entries) {
    const response = await fetch(entry.path);
    if (!response.ok) {
      throw new Error(`Missing file: ${entry.path}`);
    }
    const buffer = await response.arrayBuffer();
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

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, zipFilename);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return loaded;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function triggerDownload(url: string, filename: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
