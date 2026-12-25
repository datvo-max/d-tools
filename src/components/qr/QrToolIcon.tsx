import {
  Banknote,
  Code2,
  Contact,
  Fingerprint,
  KeyRound,
  QrCode,
  ScanQrCode,
  Wifi,
} from 'lucide-react';
import type { QrToolMeta } from '@/lib/qr/types';

const ICONS: Record<QrToolMeta['icon'], typeof QrCode> = {
  'qr-code': QrCode,
  banknote: Banknote,
  wifi: Wifi,
  contact: Contact,
  scan: ScanQrCode,
  key: KeyRound,
  fingerprint: Fingerprint,
  code: Code2,
};

export function QrToolIcon({
  icon,
  className = 'h-5 w-5',
}: {
  icon: QrToolMeta['icon'];
  className?: string;
}) {
  const Icon = ICONS[icon];
  return <Icon className={className} />;
}
