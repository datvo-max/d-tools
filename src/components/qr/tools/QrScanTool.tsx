'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  Camera,
  CameraOff,
  Check,
  Copy,
  ExternalLink,
  ScanQrCode,
} from 'lucide-react';
import { FileDropzone } from '@/components/pdf/FileDropzone';
import { ErrorAlert } from '@/components/pdf/ErrorAlert';
import { detectQrContentType, isSafeHttpUrl } from '@/lib/qr/helpers';

export function QrScanTool() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [scanningCamera, setScanningCamera] = useState(false);
  const [decoded, setDecoded] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) track.stop();
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setScanningCamera(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const decodeImageFile = useCallback(async (file: File) => {
    setError(null);
    setDecoded('');
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return objectUrl;
    });

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Không đọc được ảnh này.'));
        el.src = objectUrl;
      });

      const canvas = document.createElement('canvas');
      const maxDim = 1600;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Trình duyệt không hỗ trợ Canvas 2D.');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const result = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      });

      if (!result) {
        setError('Không tìm thấy mã QR rõ ràng trong ảnh này. Hãy thử ảnh sắc nét hoặc cắt sát mã QR hơn.');
        return;
      }
      setDecoded(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi khi giải mã ảnh QR.');
    }
  }, []);

  // Support Ctrl+V image paste anywhere on the scanner page
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            stopCamera();
            void decodeImageFile(file);
            break;
          }
        }
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [decodeImageFile, stopCamera]);

  async function startCamera() {
    setError(null);
    setDecoded('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Trình duyệt hiện tại không hỗ trợ truy cập camera. Hãy tải ảnh mã QR lên.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setScanningCamera(true);

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      const waitAndPlay = () => {
        const video = videoRef.current;
        if (!video) {
          rafRef.current = requestAnimationFrame(waitAndPlay);
          return;
        }
        video.srcObject = stream;
        void video.play();

        const tick = () => {
          if (!streamRef.current) return;
          if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const found = jsQR(imgData.data, imgData.width, imgData.height);
            if (found?.data) {
              setDecoded(found.data);
              stopCamera();
              return;
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      };
      waitAndPlay();
    } catch {
      setError('Không mở được camera. Hãy kiểm tra quyền truy cập camera của trình duyệt.');
      stopCamera();
    }
  }

  async function handleCopy() {
    if (!decoded) return;
    try {
      await navigator.clipboard.writeText(decoded);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  }

  const contentType = decoded ? detectQrContentType(decoded) : null;
  const typeLabel: Record<string, string> = {
    url: 'Đường dẫn URL',
    wifi: 'Cấu hình WiFi',
    vcard: 'Danh thiếp vCard',
    email: 'Email',
    phone: 'Số điện thoại',
    text: 'Văn bản',
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => (scanningCamera ? stopCamera() : void startCamera())}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover cursor-pointer"
        >
          {scanningCamera ? (
            <>
              <CameraOff className="h-4 w-4" />
              Tắt camera
            </>
          ) : (
            <>
              <Camera className="h-4 w-4" />
              Quét bằng camera
            </>
          )}
        </button>
        <span className="text-xs text-ink-subtle">
          Mẹo: Bạn có thể nhấn <kbd className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-ink">Ctrl + V</kbd> để dán ảnh QR từ clipboard.
        </span>
      </div>

      {scanningCamera ? (
        <div className="overflow-hidden rounded-3xl border border-line-strong bg-black p-2">
          <div className="relative mx-auto aspect-video max-w-2xl overflow-hidden rounded-2xl">
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-48 w-48 rounded-3xl border-2 border-lime-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
            </div>
          </div>
        </div>
      ) : (
        <FileDropzone
          accept="image/*"
          onFiles={(files) => {
            if (files[0]) void decodeImageFile(files[0]);
          }}
          title="Kéo thả ảnh chứa mã QR vào đây"
          description="Hỗ trợ PNG, JPG, WebP hoặc dán trực tiếp từ clipboard (Ctrl+V). Ảnh được xử lý 100% trên máy bạn."
        />
      )}

      {error ? <ErrorAlert message={error} /> : null}

      {decoded ? (
        <div className="grid gap-5 rounded-3xl border border-accent/40 bg-accent-soft/60 p-5 sm:p-6 md:grid-cols-12">
          {previewUrl ? (
            <div className="flex items-center justify-center rounded-2xl border border-line bg-white p-3 md:col-span-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Ảnh mã QR đã quét" className="max-h-44 object-contain" />
            </div>
          ) : null}

          <div className={previewUrl ? 'space-y-4 md:col-span-8' : 'space-y-4 md:col-span-12'}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-contrast">
                <ScanQrCode className="h-3.5 w-3.5" />
                Đã giải mã thành công
              </span>
              {contentType ? (
                <span className="rounded-full border border-line-strong bg-surface px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                  Loại: {typeLabel[contentType]}
                </span>
              ) : null}
            </div>

            <pre className="max-h-52 overflow-auto whitespace-pre-wrap break-all rounded-2xl border border-line bg-surface p-4 font-mono text-sm text-ink">
              {decoded}
            </pre>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Đã sao chép' : 'Sao chép nội dung'}
              </button>
              {isSafeHttpUrl(decoded) ? (
                <a
                  href={decoded}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent-text"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Mở liên kết
                </a>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
