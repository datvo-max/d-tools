'use client';

import { useState, type FormEvent } from 'react';
import { usePathname } from 'next/navigation';
import {
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Send,
} from 'lucide-react';
import { ErrorAlert } from '@/components/pdf/ErrorAlert';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

const MIN_CONTENT_EXCLUSIVE = 15; // Phải nhiều hơn 15 ký tự (>= 16)
const MAX_CONTENT_LENGTH = 3000;

interface FeedbackSectionProps {
  compactPage?: boolean;
}

export function FeedbackSection({ compactPage = false }: FeedbackSectionProps) {
  const pathname = usePathname();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [content, setContent] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const trimmedLen = content.trim().length;
  const isContentValid = trimmedLen > MIN_CONTENT_EXCLUSIVE;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!isContentValid) {
      setError(`Nội dung góp ý phải nhiều hơn 15 ký tự (hiện có ${trimmedLen} ký tự).`);
      return;
    }

    const trimmedPhone = phone.trim();
    if (trimmedPhone && !/^[0-9+\-().\s]{6,25}$/.test(trimmedPhone)) {
      setError('Số điện thoại chưa đúng định dạng. Bạn có thể kiểm tra lại hoặc để trống.');
      return;
    }

    setBusy(true);
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: trimmedPhone,
          content: content.trim(),
          source: pathname || '/',
          website,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || data.ok === false) {
        setError(data.error || 'Chưa gửi được góp ý. Vui lòng thử lại sau nhé!');
        return;
      }

      setSent(true);
      setName('');
      setPhone('');
      setContent('');
      setWebsite('');
    } catch {
      setError('Không thể kết nối máy chủ. Bạn vui lòng kiểm tra mạng và thử lại!');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      id="gop-y"
      className={cn(
        'mx-auto scroll-mt-20 px-4 sm:px-6',
        compactPage ? 'max-w-3xl py-12 sm:py-16' : 'max-w-6xl py-12'
      )}
    >
      <div className="overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-10">
        <div className={cn('grid gap-8', compactPage ? 'grid-cols-1' : 'lg:grid-cols-12')}>
          <div className={cn('space-y-3', compactPage ? '' : 'lg:col-span-5')}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-text">
              <MessageSquarePlus className="h-3.5 w-3.5" />
              Góp ý xây dựng
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Góp ý để {siteConfig.name} tốt hơn
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-[15px]">
              Bạn muốn đề xuất thêm công cụ mới, báo lỗi hoặc chia sẻ trải nghiệm sử dụng? Gửi góp
              ý nhanh ở bên cạnh — không cần đăng nhập và không bắt buộc để lại thông tin cá nhân.
            </p>
            <ul className="space-y-1.5 pt-2 text-xs text-ink-subtle sm:text-sm">
              <li>• Đề xuất tính năng mới bạn đang cần</li>
              <li>• Báo lỗi gặp phải trên máy tính hoặc điện thoại</li>
              <li>• Góp ý giao diện, tốc độ xử lý</li>
            </ul>
          </div>

          <div className={cn(compactPage ? '' : 'lg:col-span-7')}>
            {sent ? (
              <div className="flex flex-col items-start gap-4 rounded-2xl border border-accent/40 bg-accent-soft/70 p-6">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-contrast">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-ink">Cảm ơn bạn đã gửi góp ý!</h3>
                  <p className="text-sm text-ink-muted">
                    Mình đã nhận được chia sẻ của bạn và sẽ đọc để cải thiện {siteConfig.name} ngày
                    một tốt hơn.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent-text cursor-pointer"
                >
                  Gửi thêm góp ý khác
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
                {/* Honeypot anti-spam field */}
                <div aria-hidden="true" className="hidden">
                  <label htmlFor="feedback-website">Website</label>
                  <input
                    id="feedback-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5">
                    <span className="text-xs font-semibold text-ink-muted">
                      Tên <span className="font-normal text-ink-subtle">(không bắt buộc)</span>
                    </span>
                    <input
                      type="text"
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="VD: Minh Anh"
                      className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <span className="text-xs font-semibold text-ink-muted">
                      Số điện thoại{' '}
                      <span className="font-normal text-ink-subtle">(không bắt buộc)</span>
                    </span>
                    <input
                      type="tel"
                      maxLength={25}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="VD: 0901234567"
                      className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-ink-muted">
                      Nội dung góp ý <span className="text-red-500">*</span>
                    </span>
                    <span
                      className={cn(
                        'font-mono text-[11px]',
                        trimmedLen === 0
                          ? 'text-ink-subtle'
                          : isContentValid
                            ? 'text-accent-text'
                            : 'text-amber-600 dark:text-amber-400'
                      )}
                    >
                      {trimmedLen} ký tự {isContentValid ? '✓' : '(cần > 15 ký tự)'}
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    maxLength={MAX_CONTENT_LENGTH}
                    required
                    value={content}
                    onChange={(e) => {
                      setContent(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Chia sẻ ý tưởng công cụ mới, góp ý giao diện hoặc lỗi bạn gặp phải..."
                    className="w-full rounded-2xl border border-line-strong bg-canvas p-3.5 text-sm leading-relaxed text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                  />
                </label>

                {error ? <ErrorAlert message={error} /> : null}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-ink-subtle">
                    Thông tin được gửi trực tiếp đến tác giả {siteConfig.name}.
                  </p>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Đang gửi...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Gửi góp ý
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
