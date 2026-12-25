export type PdfToolSlug =
  | 'merge'
  | 'split'
  | 'image-to-pdf'
  | 'pdf-to-image'
  | 'protect'
  | 'unlock'
  | 'organize'
  | 'watermark'
  | 'page-numbers'
  | 'compress';

export type PdfToolCategory = 'all' | 'basic' | 'convert' | 'security' | 'edit' | 'optimize';

export interface PdfToolMeta {
  slug: PdfToolSlug;
  title: string;
  shortTitle: string;
  description: string;
  category: Exclude<PdfToolCategory, 'all'>;
  categoryLabel: string;
  badge?: string;
  keywords: string[];
  icon:
    | 'layers'
    | 'scissors'
    | 'images'
    | 'file-image'
    | 'lock'
    | 'unlock'
    | 'layout-grid'
    | 'stamp'
    | 'hash'
    | 'minimize';
}

export interface PdfOperationResult {
  blob: Blob;
  filename: string;
  originalSize: number;
  outputSize: number;
  pageCount?: number;
  fileCount?: number;
  note?: string;
}
