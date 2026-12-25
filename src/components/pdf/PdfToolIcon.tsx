import {
  FileImage,
  Hash,
  Images,
  Layers,
  LayoutGrid,
  Lock,
  Minimize2,
  Scissors,
  Stamp,
  Unlock,
} from 'lucide-react';
import type { PdfToolMeta } from '@/lib/pdf/types';

const ICONS: Record<PdfToolMeta['icon'], typeof Layers> = {
  layers: Layers,
  scissors: Scissors,
  images: Images,
  'file-image': FileImage,
  lock: Lock,
  unlock: Unlock,
  'layout-grid': LayoutGrid,
  stamp: Stamp,
  hash: Hash,
  minimize: Minimize2,
};

export function PdfToolIcon({
  icon,
  className = 'h-5 w-5',
}: {
  icon: PdfToolMeta['icon'];
  className?: string;
}) {
  const Icon = ICONS[icon];
  return <Icon className={className} />;
}
