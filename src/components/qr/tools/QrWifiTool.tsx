'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Printer } from 'lucide-react';
import { downloadBlob } from '@/lib/pdf/common';
import {
  buildWifiPayload,
  renderQrToCanvas,
  renderQrToSvgString,
  renderWifiCardPng,
} from '@/lib/qr/helpers';

export function QrWifiTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [encryption, setEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [hidden, setHidden] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showPwOnCard, setShowPwOnCard] = useState(true);

  const payload = useMemo(() => {
    if (!ssid.trim()) return '';
    return buildWifiPayload({ ssid: ssid.trim(), password, encryption, hidden });
  }, [ssid, password, encryption, hidden]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    renderQrToCanvas(canvas, {
      text: payload,
      size: 480,
      margin: 2,
      darkColor: '#1a2e05',
      lightColor: '#ffffff',
      errorCorrectionLevel: 'M',
    }).catch(() => {});
  }, [payload]);

  async function handleDownloadCard() {
    if (!ssid.trim()) return;
    const blob = await renderWifiCardPng({
      ssid: ssid.trim(),
      password,
      encryption,
      showPassword: showPwOnCard,
    });
    downloadBlob(blob, `wifi-${ssid.trim()}.png`);
  }

  function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `qr-wifi-${ssid.trim()}.png`);
    }, 'image/png');
  }

  async function handleDownloadSvg() {
    if (!payload) return;
    const svg = await renderQrToSvgString({
      text: payload,
      margin: 2,
      darkColor: '#1a2e05',
      lightColor: '#ffffff',
      errorCorrectionLevel: 'M',
    });
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `qr-wifi-${ssid.trim()}.svg`);
  }

  return (
    <div className="grid gap-6 rounded-3xl border border-line bg-surface p-5 sm:p-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-ink-muted">Tên mạng WiFi (SSID) *</span>
          <input
            type="text"
            value={ssid}
            onChange={(e) => setSsid(e.target.value)}
            placeholder="VD: D-Tools Coffee 5G"
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-ink-muted">Chuẩn bảo mật</span>
            <select
              value={encryption}
              onChange={(e) => setEncryption(e.target.value as 'WPA' | 'WEP' | 'nopass')}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            >
              <option value="WPA">WPA / WPA2 / WPA3 (Phổ biến)</option>
              <option value="WEP">WEP</option>
              <option value="nopass">Không có mật khẩu</option>
            </select>
          </label>

          {encryption !== 'nopass' ? (
            <div className="space-y-1.5">
              <label htmlFor="wifi-pw" className="text-xs font-semibold text-ink-muted">
                Mật khẩu WiFi
              </label>
              <div className="relative">
                <input
                  id="wifi-pw"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu WiFi"
                  className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 pr-10 text-sm text-ink outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute inset-y-0 right-2 flex items-center text-ink-subtle hover:text-ink cursor-pointer"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs font-medium text-ink-muted">
            <input
              type="checkbox"
              checked={hidden}
              onChange={(e) => setHidden(e.target.checked)}
              className="h-4 w-4 rounded accent-[#65a30d]"
            />
            Mạng ẩn (Hidden SSID)
          </label>

          {encryption !== 'nopass' ? (
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs font-medium text-ink-muted">
              <input
                type="checkbox"
                checked={showPwOnCard}
                onChange={(e) => setShowPwOnCard(e.target.checked)}
                className="h-4 w-4 rounded accent-[#65a30d]"
              />
              In kèm mật khẩu trên thẻ WiFi
            </label>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center lg:col-span-5">
        <div className="w-full max-w-[320px] rounded-3xl border border-line-strong bg-canvas p-5 text-center shadow-sm">
          <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-line bg-white p-2">
            {payload ? (
              <canvas ref={canvasRef} className="max-h-full max-w-full rounded-lg" />
            ) : (
              <p className="px-6 text-xs text-neutral-400">Nhập tên mạng WiFi để tạo mã QR</p>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              disabled={!payload}
              onClick={() => void handleDownloadCard()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Tải thẻ WiFi để in (.PNG)
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!payload}
                onClick={handleDownloadPng}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                QR PNG
              </button>
              <button
                type="button"
                disabled={!payload}
                onClick={() => void handleDownloadSvg()}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                QR SVG
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
