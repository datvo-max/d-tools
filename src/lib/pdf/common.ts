export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exp;
  return `${value >= 100 || exp === 0 ? value.toFixed(0) : value.toFixed(value >= 10 ? 1 : 2)} ${units[exp]}`;
}

export function stripExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx > 0 ? filename.slice(0, idx) : filename;
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-').trim() || 'd-tools-output';
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = sanitizeFilename(filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Parse strings like "1-3, 5, 7-9" into unique sorted 0-based page indices.
 * Returns null if input is invalid or out of range.
 */
export function parsePageRangeGroups(
  input: string,
  totalPages: number
): { groups: number[][]; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { groups: [], error: 'Vui lòng nhập khoảng trang (ví dụ: 1-3, 5, 7-9).' };
  }

  const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
  const groups: number[][] = [];

  for (const part of parts) {
    const singleMatch = /^(\d+)$/.exec(part);
    if (singleMatch) {
      const page = Number(singleMatch[1]);
      if (page < 1 || page > totalPages) {
        return {
          groups: [],
          error: `Trang ${page} nằm ngoài phạm vi tài liệu (1–${totalPages}).`,
        };
      }
      groups.push([page - 1]);
      continue;
    }

    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return {
          groups: [],
          error: `Khoảng "${part}" nằm ngoài phạm vi tài liệu (1–${totalPages}).`,
        };
      }
      const pages: number[] = [];
      if (start <= end) {
        for (let p = start; p <= end; p++) pages.push(p - 1);
      } else {
        for (let p = start; p >= end; p--) pages.push(p - 1);
      }
      groups.push(pages);
      continue;
    }

    return {
      groups: [],
      error: `Định dạng "${part}" không hợp lệ. Chỉ dùng số và dấu gạch nối (VD: 1-3, 5).`,
    };
  }

  return { groups };
}

export function flattenUniqueIndices(groups: number[][]): number[] {
  const seen = new Set<number>();
  const result: number[] = [];
  for (const group of groups) {
    for (const idx of group) {
      if (!seen.has(idx)) {
        seen.add(idx);
        result.push(idx);
      }
    }
  }
  return result;
}

export function toArrayBufferCopy(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export function uint8ToPdfBlob(bytes: Uint8Array): Blob {
  return new Blob([toArrayBufferCopy(bytes)], { type: 'application/pdf' });
}

export function hexToRgbNormalized(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

/**
 * Render arbitrary Unicode text (full Vietnamese diacritics) to a crisp transparent PNG
 * so we don't depend on external .ttf files when stamping watermarks or page numbers.
 */
export async function renderTextToPng(options: {
  text: string;
  fontSizePt: number;
  color: string;
  bold?: boolean;
  scale?: number;
}): Promise<{ bytes: Uint8Array; widthPt: number; heightPt: number }> {
  const scale = options.scale ?? 3;
  const fontFamily = '"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
  const fontWeight = options.bold ? '700' : '500';
  const fontPx = Math.max(10, options.fontSizePt) * scale;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) throw new Error('Trình duyệt không hỗ trợ Canvas 2D.');

  mCtx.font = `${fontWeight} ${fontPx}px ${fontFamily}`;
  const metrics = mCtx.measureText(options.text);
  const padX = Math.ceil(fontPx * 0.25);
  const padY = Math.ceil(fontPx * 0.22);
  const textWidth = Math.max(1, Math.ceil(metrics.width));
  const ascent = Math.ceil(metrics.actualBoundingBoxAscent || fontPx * 0.85);
  const descent = Math.ceil(metrics.actualBoundingBoxDescent || fontPx * 0.25);

  const canvas = document.createElement('canvas');
  canvas.width = textWidth + padX * 2;
  canvas.height = ascent + descent + padY * 2;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Không khởi tạo được Canvas 2D.');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = `${fontWeight} ${fontPx}px ${fontFamily}`;
  ctx.fillStyle = options.color;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(options.text, padX, padY + ascent);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Không thể xuất ảnh chữ tạm.'));
    }, 'image/png');
  });

  const buffer = await blob.arrayBuffer();
  return {
    bytes: new Uint8Array(buffer),
    widthPt: canvas.width / scale,
    heightPt: canvas.height / scale,
  };
}

/**
 * Normalize an uploaded image (JPG, PNG, WebP, GIF, BMP...) into embeddable PNG or JPEG bytes.
 */
export async function normalizeImageForPdf(file: File): Promise<{
  bytes: Uint8Array;
  format: 'png' | 'jpg';
  width: number;
  height: number;
}> {
  const rawBytes = new Uint8Array(await file.arrayBuffer());
  const mime = file.type.toLowerCase();

  // Fast path for native PNG/JPEG — still read dimensions via createImageBitmap / Image
  if (mime === 'image/jpeg' || mime === 'image/jpg' || mime === 'image/png') {
    const dims = await getImageDimensions(file);
    return {
      bytes: rawBytes,
      format: mime === 'image/png' ? 'png' : 'jpg',
      width: dims.width,
      height: dims.height,
    };
  }

  // Convert WebP / other image formats to PNG via canvas
  const bitmap = await loadHtmlImage(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.naturalWidth || bitmap.width;
  canvas.height = bitmap.naturalHeight || bitmap.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Không thể xử lý hình ảnh trên trình duyệt.');
  ctx.drawImage(bitmap, 0, 0);

  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Lỗi chuyển đổi ảnh.'))), 'image/png');
  });

  return {
    bytes: new Uint8Array(await pngBlob.arrayBuffer()),
    format: 'png',
    width: canvas.width,
    height: canvas.height,
  };
}

async function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Không đọc được ảnh "${file.name}".`));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  const img = await loadHtmlImage(file);
  return { width: img.naturalWidth || img.width, height: img.naturalHeight || img.height };
}
