export type QrToolSlug =
  | 'generate'
  | 'vietqr'
  | 'wifi'
  | 'vcard'
  | 'scan'
  | 'password'
  | 'uuid'
  | 'encoder';

export type QrToolCategory = 'all' | 'qr' | 'scan' | 'utility';

export interface QrToolMeta {
  slug: QrToolSlug;
  title: string;
  shortTitle: string;
  description: string;
  category: Exclude<QrToolCategory, 'all'>;
  categoryLabel: string;
  badge?: string;
  keywords: string[];
  icon:
    | 'qr-code'
    | 'banknote'
    | 'wifi'
    | 'contact'
    | 'scan'
    | 'key'
    | 'fingerprint'
    | 'code';
}
