'use client';

type PdfJsModule = typeof import('pdfjs-dist');
type PdfDocumentProxy = import('pdfjs-dist').PDFDocumentProxy;

let cachedPdfJs: Promise<PdfJsModule> | null = null;

export async function loadPdfJs(): Promise<PdfJsModule> {
  if (!cachedPdfJs) {
    cachedPdfJs = import('pdfjs-dist').then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      return pdfjs;
    });
  }
  return cachedPdfJs;
}

export interface OpenedPdf {
  doc: PdfDocumentProxy;
  destroy: () => Promise<void>;
}

export async function openPdfWithPdfJs(
  bytes: Uint8Array,
  password?: string
): Promise<OpenedPdf> {
  const pdfjs = await loadPdfJs();
  // Always pass a fresh copy so pdf.js worker transfer doesn't detach caller's buffer
  const data = new Uint8Array(bytes);
  const task = pdfjs.getDocument({
    data,
    password,
    useSystemFonts: true,
  });
  const doc = await task.promise;
  return {
    doc,
    destroy: async () => {
      await task.destroy();
    },
  };
}

export async function getPdfPageCountQuick(file: File): Promise<number> {
  const buffer = await file.arrayBuffer();
  const opened = await openPdfWithPdfJs(new Uint8Array(buffer));
  try {
    return opened.doc.numPages;
  } finally {
    await opened.destroy();
  }
}

export async function renderPageToDataUrl(
  doc: PdfDocumentProxy,
  pageNumber: number,
  options: { scale?: number; maxWidth?: number; format?: 'image/png' | 'image/jpeg'; quality?: number } = {}
): Promise<{ dataUrl: string; width: number; height: number }> {
  const page = await doc.getPage(pageNumber);
  const baseViewport = page.getViewport({ scale: 1 });
  let scale = options.scale ?? 1;
  if (options.maxWidth && baseViewport.width > 0) {
    scale = options.maxWidth / baseViewport.width;
  }
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));

  const ctx = canvas.getContext('2d');
  if (ctx && options.format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  await page.render({ canvas, viewport }).promise;
  page.cleanup();

  const format = options.format ?? 'image/jpeg';
  const quality = options.quality ?? 0.85;
  const dataUrl =
    format === 'image/png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL('image/jpeg', quality);

  return { dataUrl, width: canvas.width, height: canvas.height };
}

export async function renderPageToBlob(
  doc: PdfDocumentProxy,
  pageNumber: number,
  options: { scale: number; format: 'image/png' | 'image/jpeg'; quality: number }
): Promise<{ blob: Blob; width: number; height: number }> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale: options.scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));

  const ctx = canvas.getContext('2d');
  if (ctx && options.format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  await page.render({ canvas, viewport }).promise;
  page.cleanup();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error(`Không xuất được ảnh trang ${pageNumber}.`))),
      options.format,
      options.quality
    );
  });

  return { blob, width: canvas.width, height: canvas.height };
}
