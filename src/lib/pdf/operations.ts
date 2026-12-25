'use client';

import JSZip from 'jszip';
import { PDFDocument, degrees } from '@cantoo/pdf-lib';
import {
  flattenUniqueIndices,
  normalizeImageForPdf,
  parsePageRangeGroups,
  renderTextToPng,
  stripExtension,
  uint8ToPdfBlob,
} from './common';
import { openPdfWithPdfJs, renderPageToBlob } from './render';
import type { PdfOperationResult } from './types';

function formatPdfLoadError(err: unknown, filename?: string): Error {
  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();
  const label = filename ? ` "${filename}"` : '';
  if (lower.includes('password') || lower.includes('encrypted') || lower.includes('incorrect')) {
    return new Error(
      `Tệp${label} đang được bảo vệ bằng mật khẩu. Vui lòng dùng công cụ "Gỡ mật khẩu PDF" trước khi xử lý.`
    );
  }
  return new Error(`Không thể đọc tệp PDF${label}. Hãy chắc chắn đây là tệp PDF hợp lệ.`);
}

async function loadEditablePdf(file: File): Promise<{ doc: PDFDocument; bytes: Uint8Array }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  try {
    const doc = await PDFDocument.load(bytes);
    return { doc, bytes };
  } catch (err) {
    throw formatPdfLoadError(err, file.name);
  }
}

/* -------------------------------------------------------------------------- */
/* 1. GỘP PDF (MERGE)                                                         */
/* -------------------------------------------------------------------------- */

export interface MergeInputItem {
  file: File;
  range?: string;
}

export async function mergePdfs(
  items: MergeInputItem[],
  outputName = 'd-tools-merged.pdf'
): Promise<PdfOperationResult> {
  if (items.length < 2) {
    throw new Error('Vui lòng chọn ít nhất 2 tệp PDF để gộp.');
  }

  const merged = await PDFDocument.create();
  let originalSize = 0;

  for (const item of items) {
    originalSize += item.file.size;
    const { doc } = await loadEditablePdf(item.file);
    const total = doc.getPageCount();
    let indices = Array.from({ length: total }, (_, i) => i);

    if (item.range && item.range.trim()) {
      const parsed = parsePageRangeGroups(item.range, total);
      if (parsed.error) {
        throw new Error(`Tệp "${item.file.name}": ${parsed.error}`);
      }
      indices = parsed.groups.flat();
    }

    const copied = await merged.copyPages(doc, indices);
    for (const page of copied) {
      merged.addPage(page);
    }
  }

  const outputBytes = await merged.save({ useObjectStreams: true });
  return {
    blob: uint8ToPdfBlob(outputBytes),
    filename: outputName.endsWith('.pdf') ? outputName : `${outputName}.pdf`,
    originalSize,
    outputSize: outputBytes.byteLength,
    pageCount: merged.getPageCount(),
    fileCount: items.length,
  };
}

/* -------------------------------------------------------------------------- */
/* 2. TÁCH PDF (SPLIT)                                                        */
/* -------------------------------------------------------------------------- */

export type SplitMode = 'range-combined' | 'range-separate' | 'every-page' | 'fixed-chunk';

export interface SplitOptions {
  mode: SplitMode;
  range?: string;
  chunkSize?: number;
}

export async function splitPdf(file: File, options: SplitOptions): Promise<PdfOperationResult> {
  const { doc } = await loadEditablePdf(file);
  const totalPages = doc.getPageCount();
  const baseName = stripExtension(file.name);

  if (options.mode === 'range-combined') {
    const parsed = parsePageRangeGroups(options.range || '', totalPages);
    if (parsed.error) throw new Error(parsed.error);
    const indices = flattenUniqueIndices(parsed.groups);
    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(doc, indices);
    for (const page of copied) outDoc.addPage(page);
    const outBytes = await outDoc.save({ useObjectStreams: true });

    return {
      blob: uint8ToPdfBlob(outBytes),
      filename: `${baseName}-tach.pdf`,
      originalSize: file.size,
      outputSize: outBytes.byteLength,
      pageCount: outDoc.getPageCount(),
      fileCount: 1,
    };
  }

  let groups: number[][] = [];
  if (options.mode === 'every-page') {
    groups = Array.from({ length: totalPages }, (_, i) => [i]);
  } else if (options.mode === 'fixed-chunk') {
    const step = Math.max(1, Math.floor(options.chunkSize ?? 1));
    for (let i = 0; i < totalPages; i += step) {
      const end = Math.min(totalPages, i + step);
      groups.push(Array.from({ length: end - i }, (_, k) => i + k));
    }
  } else {
    const parsed = parsePageRangeGroups(options.range || '', totalPages);
    if (parsed.error) throw new Error(parsed.error);
    groups = parsed.groups;
  }

  const zip = new JSZip();
  for (let i = 0; i < groups.length; i++) {
    const indices = groups[i];
    const partDoc = await PDFDocument.create();
    const copied = await partDoc.copyPages(doc, indices);
    for (const page of copied) partDoc.addPage(page);
    const partBytes = await partDoc.save({ useObjectStreams: true });
    const first = indices[0] + 1;
    const last = indices[indices.length - 1] + 1;
    const label = first === last ? `trang-${first}` : `trang-${first}-${last}`;
    zip.file(`${baseName}-${String(i + 1).padStart(2, '0')}-${label}.pdf`, partBytes);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  return {
    blob: zipBlob,
    filename: `${baseName}-tach-${groups.length}-file.zip`,
    originalSize: file.size,
    outputSize: zipBlob.size,
    pageCount: groups.reduce((acc, g) => acc + g.length, 0),
    fileCount: groups.length,
  };
}

/* -------------------------------------------------------------------------- */
/* 3. ẢNH SANG PDF (IMAGE -> PDF)                                             */
/* -------------------------------------------------------------------------- */

export type PageSizeOption = 'a4' | 'letter' | 'fit';
export type OrientationOption = 'auto' | 'portrait' | 'landscape';
export type MarginOption = 'none' | 'small' | 'medium';

export interface ImageToPdfOptions {
  pageSize: PageSizeOption;
  orientation: OrientationOption;
  margin: MarginOption;
  fitMode: 'contain' | 'cover';
}

const PAGE_DIMS: Record<'a4' | 'letter', [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

const MARGINS: Record<MarginOption, number> = {
  none: 0,
  small: 24,
  medium: 48,
};

export async function imagesToPdf(
  files: File[],
  options: ImageToPdfOptions,
  outputName = 'd-tools-images.pdf'
): Promise<PdfOperationResult> {
  if (files.length === 0) {
    throw new Error('Vui lòng chọn ít nhất 1 hình ảnh.');
  }

  const pdfDoc = await PDFDocument.create();
  let originalSize = 0;
  const margin = MARGINS[options.margin];

  for (const file of files) {
    originalSize += file.size;
    const normalized = await normalizeImageForPdf(file);
    const embedded =
      normalized.format === 'png'
        ? await pdfDoc.embedPng(normalized.bytes)
        : await pdfDoc.embedJpg(normalized.bytes);

    if (options.pageSize === 'fit') {
      const pageW = normalized.width + margin * 2;
      const pageH = normalized.height + margin * 2;
      const page = pdfDoc.addPage([pageW, pageH]);
      page.drawImage(embedded, {
        x: margin,
        y: margin,
        width: normalized.width,
        height: normalized.height,
      });
      continue;
    }

    const [baseW, baseH] = PAGE_DIMS[options.pageSize];
    const isImageLandscape = normalized.width > normalized.height;
    const landscape =
      options.orientation === 'landscape' ||
      (options.orientation === 'auto' && isImageLandscape);

    const pageW = landscape ? baseH : baseW;
    const pageH = landscape ? baseW : baseH;
    const page = pdfDoc.addPage([pageW, pageH]);

    const boxW = Math.max(10, pageW - margin * 2);
    const boxH = Math.max(10, pageH - margin * 2);
    const scaleContain = Math.min(boxW / normalized.width, boxH / normalized.height);
    const scaleCover = Math.max(boxW / normalized.width, boxH / normalized.height);
    const scale = options.fitMode === 'cover' ? scaleCover : scaleContain;

    const drawW = normalized.width * scale;
    const drawH = normalized.height * scale;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;

    page.drawImage(embedded, { x, y, width: drawW, height: drawH });
  }

  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  return {
    blob: uint8ToPdfBlob(outBytes),
    filename: outputName.endsWith('.pdf') ? outputName : `${outputName}.pdf`,
    originalSize,
    outputSize: outBytes.byteLength,
    pageCount: pdfDoc.getPageCount(),
    fileCount: files.length,
  };
}

/* -------------------------------------------------------------------------- */
/* 4. PDF SANG ẢNH (PDF -> IMAGES)                                            */
/* -------------------------------------------------------------------------- */

export interface PdfToImagesOptions {
  format: 'png' | 'jpg';
  scale: number;
  quality: number;
  range?: string;
}

export interface ExportedImageItem {
  pageNumber: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

export async function convertPdfToImages(
  file: File,
  options: PdfToImagesOptions,
  onProgress?: (current: number, total: number) => void
): Promise<{ items: ExportedImageItem[]; zipBlob: Blob; zipFilename: string }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const opened = await openPdfWithPdfJs(bytes);
  const pdfDoc = opened.doc;
  const totalPages = pdfDoc.numPages;

  let pageIndices = Array.from({ length: totalPages }, (_, i) => i);
  if (options.range && options.range.trim()) {
    const parsed = parsePageRangeGroups(options.range, totalPages);
    if (parsed.error) {
      await opened.destroy();
      throw new Error(parsed.error);
    }
    pageIndices = flattenUniqueIndices(parsed.groups);
  }

  const baseName = stripExtension(file.name);
  const mime = options.format === 'png' ? 'image/png' : 'image/jpeg';
  const ext = options.format === 'png' ? 'png' : 'jpg';
  const zip = new JSZip();
  const items: ExportedImageItem[] = [];

  try {
    for (let i = 0; i < pageIndices.length; i++) {
      const pageNumber = pageIndices[i] + 1;
      onProgress?.(i + 1, pageIndices.length);
      const rendered = await renderPageToBlob(pdfDoc, pageNumber, {
        scale: options.scale,
        format: mime,
        quality: options.quality,
      });
      const filename = `${baseName}-trang-${String(pageNumber).padStart(2, '0')}.${ext}`;
      zip.file(filename, rendered.blob);
      items.push({
        pageNumber,
        filename,
        blob: rendered.blob,
        previewUrl: URL.createObjectURL(rendered.blob),
        width: rendered.width,
        height: rendered.height,
      });
    }
  } finally {
    await opened.destroy();
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  return {
    items,
    zipBlob,
    zipFilename: `${baseName}-anh-${items.length}-trang.zip`,
  };
}

/* -------------------------------------------------------------------------- */
/* 5. ĐẶT MẬT KHẨU PDF (PROTECT · AES-256)                                    */
/* -------------------------------------------------------------------------- */

export interface ProtectOptions {
  userPassword: string;
  ownerPassword?: string;
  allowPrinting: boolean;
  allowCopying: boolean;
  allowModifying: boolean;
  allowAnnotating: boolean;
}

export async function protectPdf(
  file: File,
  options: ProtectOptions
): Promise<PdfOperationResult> {
  if (!options.userPassword.trim()) {
    throw new Error('Vui lòng nhập mật khẩu mở tệp PDF.');
  }

  const { doc } = await loadEditablePdf(file);
  doc.encrypt({
    userPassword: options.userPassword,
    ownerPassword: options.ownerPassword?.trim() || options.userPassword,
    algorithm: 'AES-256',
    permissions: {
      printing: options.allowPrinting ? 'highResolution' : false,
      copying: options.allowCopying,
      modifying: options.allowModifying,
      annotating: options.allowAnnotating,
      fillingForms: options.allowModifying || options.allowAnnotating,
      documentAssembly: options.allowModifying,
      contentAccessibility: true,
    },
  });

  const outBytes = await doc.save();
  const baseName = stripExtension(file.name);
  return {
    blob: uint8ToPdfBlob(outBytes),
    filename: `${baseName}-da-khoa.pdf`,
    originalSize: file.size,
    outputSize: outBytes.byteLength,
    pageCount: doc.getPageCount(),
    note: 'Đã mã hóa bằng chuẩn AES-256 (ISO 32000-2).',
  };
}

/* -------------------------------------------------------------------------- */
/* 6. GỠ MẬT KHẨU PDF (UNLOCK)                                                */
/* -------------------------------------------------------------------------- */

export async function unlockPdf(file: File, password: string): Promise<PdfOperationResult> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { password });
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('password') || msg.includes('decrypt') || msg.includes('wrong') || msg.includes('invalid')) {
      throw new Error('Mật khẩu chưa chính xác hoặc kiểu mã hóa không được hỗ trợ. Vui lòng thử lại.');
    }
    throw new Error('Không thể giải mã tệp PDF này. Hãy kiểm tra tệp và mật khẩu.');
  }

  // Copy all pages into a clean unencrypted document
  const cleanDoc = await PDFDocument.create();
  const indices = Array.from({ length: doc.getPageCount() }, (_, i) => i);
  const copied = await cleanDoc.copyPages(doc, indices);
  for (const page of copied) cleanDoc.addPage(page);

  const outBytes = await cleanDoc.save({ useObjectStreams: true });
  const baseName = stripExtension(file.name);
  return {
    blob: uint8ToPdfBlob(outBytes),
    filename: `${baseName}-da-mo-khoa.pdf`,
    originalSize: file.size,
    outputSize: outBytes.byteLength,
    pageCount: cleanDoc.getPageCount(),
    note: 'Đã gỡ mật khẩu và tạo bản sao không mã hóa.',
  };
}

/* -------------------------------------------------------------------------- */
/* 7. SẮP XẾP, XOAY & XÓA TRANG (ORGANIZE)                                    */
/* -------------------------------------------------------------------------- */

export interface OrganizedPageSpec {
  /** 0-based original page index */
  originalIndex: number;
  /** Additional rotation delta in degrees (0, 90, 180, 270) */
  rotationDelta: number;
}

export async function organizePdf(
  file: File,
  pages: OrganizedPageSpec[]
): Promise<PdfOperationResult> {
  if (pages.length === 0) {
    throw new Error('Phải giữ lại ít nhất 1 trang để xuất file PDF.');
  }

  const { doc } = await loadEditablePdf(file);
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(
    doc,
    pages.map((p) => p.originalIndex)
  );

  for (let i = 0; i < copied.length; i++) {
    const page = copied[i];
    const current = page.getRotation().angle;
    const nextAngle = ((current + pages[i].rotationDelta) % 360 + 360) % 360;
    page.setRotation(degrees(nextAngle));
    outDoc.addPage(page);
  }

  const outBytes = await outDoc.save({ useObjectStreams: true });
  const baseName = stripExtension(file.name);
  return {
    blob: uint8ToPdfBlob(outBytes),
    filename: `${baseName}-da-sap-xep.pdf`,
    originalSize: file.size,
    outputSize: outBytes.byteLength,
    pageCount: outDoc.getPageCount(),
  };
}

/* -------------------------------------------------------------------------- */
/* 8. ĐÓNG DẤU WATERMARK                                                      */
/* -------------------------------------------------------------------------- */

export type WatermarkPosition = 'center' | 'tile' | 'top' | 'bottom';

export interface WatermarkOptions {
  kind: 'text' | 'image';
  text?: string;
  fontSize?: number;
  color?: string;
  imageFile?: File | null;
  imageScale?: number; // 0.1 to 1 (fraction of page width)
  opacity: number; // 0.05 to 1
  rotation: number; // degrees (-90 to 90)
  position: WatermarkPosition;
  range?: string;
}

export async function applyWatermark(
  file: File,
  options: WatermarkOptions
): Promise<PdfOperationResult> {
  const { doc } = await loadEditablePdf(file);
  const totalPages = doc.getPageCount();

  let indices = Array.from({ length: totalPages }, (_, i) => i);
  if (options.range && options.range.trim()) {
    const parsed = parsePageRangeGroups(options.range, totalPages);
    if (parsed.error) throw new Error(parsed.error);
    indices = flattenUniqueIndices(parsed.groups);
  }

  let embeddedImage: Awaited<ReturnType<PDFDocument['embedPng']>>;
  let stampW = 0;
  let stampH = 0;

  if (options.kind === 'image') {
    if (!options.imageFile) {
      throw new Error('Vui lòng chọn ảnh logo để đóng dấu Watermark.');
    }
    const normalized = await normalizeImageForPdf(options.imageFile);
    embeddedImage =
      normalized.format === 'png'
        ? await doc.embedPng(normalized.bytes)
        : await doc.embedJpg(normalized.bytes);
    stampW = normalized.width;
    stampH = normalized.height;
  } else {
    const text = (options.text ?? '').trim();
    if (!text) throw new Error('Vui lòng nhập nội dung Watermark.');
    const rendered = await renderTextToPng({
      text,
      fontSizePt: options.fontSize ?? 42,
      color: options.color ?? '#4d7c0f',
      bold: true,
      scale: 3,
    });
    embeddedImage = await doc.embedPng(rendered.bytes);
    stampW = rendered.widthPt;
    stampH = rendered.heightPt;
  }

  const rad = (options.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const drawCenteredAt = (
    page: ReturnType<PDFDocument['getPage']>,
    cx: number,
    cy: number,
    w: number,
    h: number
  ) => {
    // Rotate around the center of the stamp (cx, cy)
    const x = cx - (w / 2) * cos + (h / 2) * sin;
    const y = cy - (w / 2) * sin - (h / 2) * cos;
    page.drawImage(embeddedImage, {
      x,
      y,
      width: w,
      height: h,
      opacity: options.opacity,
      rotate: degrees(options.rotation),
    });
  };

  for (const idx of indices) {
    const page = doc.getPage(idx);
    const { width, height } = page.getSize();

    let w = stampW;
    let h = stampH;
    if (options.kind === 'image') {
      const targetW = width * Math.max(0.08, Math.min(0.95, options.imageScale ?? 0.3));
      const ratio = targetW / stampW;
      w = targetW;
      h = stampH * ratio;
    }

    if (options.position === 'tile') {
      const cols = 3;
      const rows = 4;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = ((c + 0.5) / cols) * width;
          const cy = ((r + 0.5) / rows) * height;
          drawCenteredAt(page, cx, cy, w * 0.72, h * 0.72);
        }
      }
    } else if (options.position === 'top') {
      drawCenteredAt(page, width / 2, height * 0.85, w, h);
    } else if (options.position === 'bottom') {
      drawCenteredAt(page, width / 2, height * 0.15, w, h);
    } else {
      drawCenteredAt(page, width / 2, height / 2, w, h);
    }
  }

  const outBytes = await doc.save({ useObjectStreams: true });
  const baseName = stripExtension(file.name);
  return {
    blob: uint8ToPdfBlob(outBytes),
    filename: `${baseName}-watermark.pdf`,
    originalSize: file.size,
    outputSize: outBytes.byteLength,
    pageCount: doc.getPageCount(),
    note: `Đã áp dụng watermark lên ${indices.length}/${totalPages} trang.`,
  };
}

/* -------------------------------------------------------------------------- */
/* 9. ĐÁNH SỐ TRANG (PAGE NUMBERS)                                            */
/* -------------------------------------------------------------------------- */

export type PageNumberPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type PageNumberFormat = 'number' | 'number-of-total' | 'trang-number' | 'trang-of-total';

export interface PageNumbersOptions {
  position: PageNumberPosition;
  format: PageNumberFormat;
  startNumber: number;
  fontSize: number;
  color: string;
  margin: number;
  skipFirstPage: boolean;
}

export function formatPageNumberLabel(
  format: PageNumberFormat,
  current: number,
  total: number
): string {
  switch (format) {
    case 'number-of-total':
      return `${current} / ${total}`;
    case 'trang-number':
      return `Trang ${current}`;
    case 'trang-of-total':
      return `Trang ${current} / ${total}`;
    default:
      return `${current}`;
  }
}

export async function addPageNumbers(
  file: File,
  options: PageNumbersOptions
): Promise<PdfOperationResult> {
  const { doc } = await loadEditablePdf(file);
  const totalPages = doc.getPageCount();
  const startIndex = options.skipFirstPage ? 1 : 0;
  const displayTotal = totalPages - startIndex + (options.startNumber - 1);

  for (let i = startIndex; i < totalPages; i++) {
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const num = options.startNumber + (i - startIndex);
    const label = formatPageNumberLabel(options.format, num, displayTotal);

    const rendered = await renderTextToPng({
      text: label,
      fontSizePt: options.fontSize,
      color: options.color,
      bold: false,
      scale: 3,
    });
    const img = await doc.embedPng(rendered.bytes);
    const margin = Math.max(8, options.margin);

    let x = margin;
    if (options.position.endsWith('center')) {
      x = (width - rendered.widthPt) / 2;
    } else if (options.position.endsWith('right')) {
      x = width - margin - rendered.widthPt;
    }

    const y = options.position.startsWith('top')
      ? height - margin - rendered.heightPt
      : margin;

    page.drawImage(img, {
      x,
      y,
      width: rendered.widthPt,
      height: rendered.heightPt,
    });
  }

  const outBytes = await doc.save({ useObjectStreams: true });
  const baseName = stripExtension(file.name);
  return {
    blob: uint8ToPdfBlob(outBytes),
    filename: `${baseName}-danh-so-trang.pdf`,
    originalSize: file.size,
    outputSize: outBytes.byteLength,
    pageCount: totalPages,
    note: options.skipFirstPage
      ? `Đã đánh số ${Math.max(0, totalPages - 1)} trang (bỏ qua trang bìa).`
      : `Đã đánh số toàn bộ ${totalPages} trang.`,
  };
}

/* -------------------------------------------------------------------------- */
/* 10. NÉN PDF (COMPRESS)                                                     */
/* -------------------------------------------------------------------------- */

export type CompressLevel = 'lossless' | 'balanced' | 'strong';

export async function compressPdf(
  file: File,
  level: CompressLevel,
  onProgress?: (current: number, total: number) => void
): Promise<PdfOperationResult> {
  const baseName = stripExtension(file.name);

  if (level === 'lossless') {
    const { doc } = await loadEditablePdf(file);
    doc.setProducer('D-Tools');
    doc.setCreator('D-Tools');
    const outBytes = await doc.save({
      useObjectStreams: true,
      objectsPerTick: 50,
    });
    const saved = file.size > outBytes.byteLength;
    return {
      blob: uint8ToPdfBlob(outBytes),
      filename: `${baseName}-toi-uu.pdf`,
      originalSize: file.size,
      outputSize: outBytes.byteLength,
      pageCount: doc.getPageCount(),
      note: saved
        ? 'Đã tối ưu cấu trúc PDF và giữ nguyên chất lượng chữ/vector.'
        : 'Tệp này đã được tối ưu khá gọn ở chế độ giữ nguyên vector. Hãy thử chế độ "Cân bằng" hoặc "Nén mạnh" nếu cần giảm sâu hơn.',
    };
  }

  const scale = level === 'balanced' ? 1.45 : 1.05;
  const quality = level === 'balanced' ? 0.72 : 0.52;
  const rawBytes = new Uint8Array(await file.arrayBuffer());
  const opened = await openPdfWithPdfJs(rawBytes);
  const srcDoc = opened.doc;
  const totalPages = srcDoc.numPages;
  const outDoc = await PDFDocument.create();

  try {
    for (let p = 1; p <= totalPages; p++) {
      onProgress?.(p, totalPages);
      const pdfPage = await srcDoc.getPage(p);
      const originalViewport = pdfPage.getViewport({ scale: 1 });
      const rendered = await renderPageToBlob(srcDoc, p, {
        scale,
        format: 'image/jpeg',
        quality,
      });
      const jpgBytes = new Uint8Array(await rendered.blob.arrayBuffer());
      const embedded = await outDoc.embedJpg(jpgBytes);
      const page = outDoc.addPage([originalViewport.width, originalViewport.height]);
      page.drawImage(embedded, {
        x: 0,
        y: 0,
        width: originalViewport.width,
        height: originalViewport.height,
      });
      pdfPage.cleanup();
    }
  } finally {
    await opened.destroy();
  }

  const outBytes = await outDoc.save({ useObjectStreams: true });
  return {
    blob: uint8ToPdfBlob(outBytes),
    filename: `${baseName}-da-nen.pdf`,
    originalSize: file.size,
    outputSize: outBytes.byteLength,
    pageCount: totalPages,
    note:
      level === 'balanced'
        ? 'Nén cân bằng (JPG 72%, tỉ lệ 1.45×). Nội dung trang đã chuyển thành ảnh tối ưu.'
        : 'Nén mạnh (JPG 52%, tỉ lệ 1.05×). Phù hợp gửi email dung lượng thấp.',
  };
}
