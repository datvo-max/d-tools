import QRCode from 'qrcode';

export type QrErrorLevel = 'L' | 'M' | 'Q' | 'H';

export interface RenderQrOptions {
  text: string;
  size: number;
  margin: number;
  darkColor: string;
  lightColor: string;
  errorCorrectionLevel: QrErrorLevel;
  logoDataUrl?: string;
  logoScale?: number; // 0.14 to 0.28 of QR width
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không thể tải ảnh logo.'));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export async function renderQrToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderQrOptions
): Promise<void> {
  const payload = options.text.trim();
  if (!payload) return;

  const ecLevel: QrErrorLevel = options.logoDataUrl ? 'H' : options.errorCorrectionLevel;
  await QRCode.toCanvas(canvas, payload, {
    width: options.size,
    margin: options.margin,
    errorCorrectionLevel: ecLevel,
    color: {
      dark: options.darkColor,
      light: options.lightColor,
    },
  });

  if (options.logoDataUrl) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = await loadImageElement(options.logoDataUrl);
    const ratio = Math.max(0.12, Math.min(0.28, options.logoScale ?? 0.2));
    const boxSize = Math.round(canvas.width * ratio);
    const pad = Math.max(6, Math.round(boxSize * 0.14));
    const total = boxSize + pad * 2;
    const x = Math.round((canvas.width - total) / 2);
    const y = Math.round((canvas.height - total) / 2);

    ctx.save();
    drawRoundedRect(ctx, x, y, total, total, Math.round(total * 0.2));
    ctx.fillStyle = options.lightColor;
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRect(
      ctx,
      x + pad,
      y + pad,
      boxSize,
      boxSize,
      Math.round(boxSize * 0.16)
    );
    ctx.clip();
    ctx.drawImage(img, x + pad, y + pad, boxSize, boxSize);
    ctx.restore();
  }
}

export async function renderQrToSvgString(options: {
  text: string;
  margin: number;
  darkColor: string;
  lightColor: string;
  errorCorrectionLevel: QrErrorLevel;
}): Promise<string> {
  return QRCode.toString(options.text.trim(), {
    type: 'svg',
    margin: options.margin,
    errorCorrectionLevel: options.errorCorrectionLevel,
    color: {
      dark: options.darkColor,
      light: options.lightColor,
    },
  });
}

export function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

export function buildWifiPayload(params: {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}): string {
  const ssid = escapeWifiValue(params.ssid);
  const enc = params.encryption;
  const pwd = enc === 'nopass' ? '' : escapeWifiValue(params.password);
  const hidden = params.hidden ? 'H:true;' : '';
  return `WIFI:T:${enc};S:${ssid};P:${pwd};${hidden};`;
}

export async function renderWifiCardPng(params: {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  showPassword: boolean;
  darkColor?: string;
}): Promise<Blob> {
  const payload = buildWifiPayload({
    ssid: params.ssid,
    password: params.password,
    encryption: params.encryption,
    hidden: false,
  });

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, payload, {
    width: 480,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: params.darkColor ?? '#1a2e05', light: '#ffffff' },
  });

  const cardW = 640;
  const cardH = params.showPassword && params.encryption !== 'nopass' ? 810 : 750;
  const canvas = document.createElement('canvas');
  canvas.width = cardW;
  canvas.height = cardH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Không khởi tạo được Canvas.');

  ctx.fillStyle = '#f8faf5';
  ctx.fillRect(0, 0, cardW, cardH);

  drawRoundedRect(ctx, 28, 28, cardW - 56, cardH - 56, 36);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#d9f99d';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#4d7c0f';
  ctx.font = '700 22px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('QUÉT ĐỂ KẾT NỐI WI-FI', cardW / 2, 92);

  ctx.drawImage(qrCanvas, (cardW - 440) / 2, 125, 440, 440);

  ctx.fillStyle = '#141c10';
  ctx.font = '800 32px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(params.ssid || 'Wi-Fi', cardW / 2, 622);

  if (params.showPassword && params.encryption !== 'nopass') {
    ctx.fillStyle = '#414e3a';
    ctx.font = '500 24px "JetBrains Mono", monospace';
    ctx.fillText(`Mật khẩu: ${params.password}`, cardW / 2, 672);
  } else if (params.encryption === 'nopass') {
    ctx.fillStyle = '#65a30d';
    ctx.font = '600 22px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('Mạng mở (không cần mật khẩu)', cardW / 2, 672);
  }

  ctx.fillStyle = '#8a9981';
  ctx.font = '500 16px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('Tạo bởi D-Tools', cardW / 2, cardH - 56);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Không xuất được ảnh thẻ WiFi.'))), 'image/png');
  });
}

export interface VCardData {
  fullName: string;
  organization: string;
  title: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  note: string;
}

function escapeVCard(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

export function buildVCardPayload(data: VCardData): string {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
  const fn = data.fullName.trim();
  if (fn) {
    lines.push(`FN:${escapeVCard(fn)}`);
    lines.push(`N:${escapeVCard(fn)};;;;`);
  }
  if (data.organization.trim()) lines.push(`ORG:${escapeVCard(data.organization.trim())}`);
  if (data.title.trim()) lines.push(`TITLE:${escapeVCard(data.title.trim())}`);
  if (data.phone.trim()) lines.push(`TEL;TYPE=CELL:${data.phone.trim()}`);
  if (data.email.trim()) lines.push(`EMAIL:${data.email.trim()}`);
  if (data.website.trim()) lines.push(`URL:${data.website.trim()}`);
  if (data.address.trim()) lines.push(`ADR;TYPE=WORK:;;${escapeVCard(data.address.trim())};;;;`);
  if (data.note.trim()) lines.push(`NOTE:${escapeVCard(data.note.trim())}`);
  lines.push('END:VCARD');
  return lines.join('\n');
}

export function isSafeHttpUrl(text: string): boolean {
  try {
    const parsed = new URL(text.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function detectQrContentType(text: string): 'url' | 'wifi' | 'vcard' | 'email' | 'phone' | 'text' {
  const trimmed = text.trim();
  if (isSafeHttpUrl(trimmed)) return 'url';
  if (/^WIFI:/i.test(trimmed)) return 'wifi';
  if (/^BEGIN:VCARD/i.test(trimmed)) return 'vcard';
  if (/^mailto:/i.test(trimmed)) return 'email';
  if (/^tel:/i.test(trimmed)) return 'phone';
  return 'text';
}

/* -------------------------------------------------------------------------- */
/* Password, UUID & Encoding utilities                                        */
/* -------------------------------------------------------------------------- */

const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{}:;,.?';
const AMBIGUOUS = /[0O1lI|`'"]/g;

function secureRandomInt(max: number): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % max;
}

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export function generateSecurePassword(opts: PasswordOptions): string {
  const pools: string[] = [];
  const clean = (s: string) => (opts.excludeAmbiguous ? s.replace(AMBIGUOUS, '') : s);

  if (opts.lowercase) pools.push(clean(LOWER));
  if (opts.uppercase) pools.push(clean(UPPER));
  if (opts.numbers) pools.push(clean(DIGITS));
  if (opts.symbols) pools.push(clean(SYMBOLS));

  const validPools = pools.filter((p) => p.length > 0);
  if (validPools.length === 0) return '';

  const allChars = validPools.join('');
  const length = Math.max(4, Math.min(128, Math.floor(opts.length)));
  const chars: string[] = [];

  // Ensure at least one character from each enabled pool
  for (const pool of validPools) {
    if (chars.length < length) {
      chars.push(pool[secureRandomInt(pool.length)]);
    }
  }
  while (chars.length < length) {
    chars.push(allChars[secureRandomInt(allChars.length)]);
  }

  // Fisher-Yates shuffle using Web Crypto
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function calculatePasswordEntropy(opts: PasswordOptions): number {
  let poolSize = 0;
  const clean = (s: string) => (opts.excludeAmbiguous ? s.replace(AMBIGUOUS, '') : s).length;
  if (opts.lowercase) poolSize += clean(LOWER);
  if (opts.uppercase) poolSize += clean(UPPER);
  if (opts.numbers) poolSize += clean(DIGITS);
  if (opts.symbols) poolSize += clean(SYMBOLS);
  if (poolSize <= 1) return 0;
  return Math.round(opts.length * Math.log2(poolSize));
}

export function generateUuidV4(options?: { uppercase?: boolean; noHyphens?: boolean }): string {
  let value: string = crypto.randomUUID();
  if (options?.noHyphens) value = value.replaceAll('-', '');
  if (options?.uppercase) value = value.toUpperCase();
  return value;
}

export function generateShortId(length = 12): string {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < Math.max(4, Math.min(64, length)); i++) {
    out += alphabet[secureRandomInt(alphabet.length)];
  }
  return out;
}

export function generateHexToken(byteCount = 32, uppercase = false): string {
  const bytes = new Uint8Array(Math.max(4, Math.min(128, byteCount)));
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return uppercase ? hex.toUpperCase() : hex;
}

export function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

export function base64ToUtf8(input: string): string {
  const clean = input.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function toVietnameseSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
