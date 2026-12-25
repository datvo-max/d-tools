import type { DonateConfig } from '@/config/site';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildVietQrUrl(
  donate: DonateConfig,
  amount: number,
  message: string
): string {
  const bankId = encodeURIComponent(donate.bankId.trim());
  const accountNo = encodeURIComponent(donate.accountNumber.trim());
  const template = encodeURIComponent(donate.template || 'compact2');
  const params = new URLSearchParams();

  if (Number.isFinite(amount) && amount > 0) {
    params.set('amount', String(Math.round(amount)));
  }

  const trimmedMessage = message.trim();
  if (trimmedMessage) {
    params.set('addInfo', trimmedMessage);
  }

  const accountName = donate.accountName.trim();
  if (accountName) {
    params.set('accountName', accountName);
  }

  const query = params.toString();
  return `https://img.vietqr.io/image/${bankId}-${accountNo}-${template}.png${query ? `?${query}` : ''}`;
}
