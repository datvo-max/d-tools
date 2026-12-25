import { NextResponse } from 'next/server';

const MAX_NAME_LENGTH = 100;
const MAX_PHONE_LENGTH = 30;
const MAX_CONTENT_LENGTH = 3000;
const MIN_CONTENT_EXCLUSIVE = 15; // Phải nhiều hơn 15 ký tự (>= 16)

interface FeedbackBody {
  name?: unknown;
  phone?: unknown;
  content?: unknown;
  source?: unknown;
  /** Honeypot field — real users leave this empty */
  website?: unknown;
}

function asCleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeSheetCell(value: string, forceText = false): string {
  if (!value) return '';
  if (forceText || /^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

export async function POST(request: Request) {
  let body: FeedbackBody;
  try {
    body = (await request.json()) as FeedbackBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Dữ liệu gửi lên không hợp lệ.' },
      { status: 400 }
    );
  }

  // Silently accept bots filling the hidden honeypot field
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = asCleanString(body.name, MAX_NAME_LENGTH);
  const phone = asCleanString(body.phone, MAX_PHONE_LENGTH);
  const content = asCleanString(body.content, MAX_CONTENT_LENGTH);
  const source = asCleanString(body.source, 120) || '/';

  if (content.length <= MIN_CONTENT_EXCLUSIVE) {
    return NextResponse.json(
      {
        ok: false,
        error: `Nội dung góp ý phải nhiều hơn 15 ký tự (hiện có ${content.length} ký tự).`,
      },
      { status: 400 }
    );
  }

  if (phone && !/^[0-9+\-().\s]{6,25}$/.test(phone)) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Số điện thoại không hợp lệ. Vui lòng kiểm tra lại hoặc để trống.',
      },
      { status: 400 }
    );
  }

  const webhookUrl = process.env.FEEDBACK_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Hệ thống tiếp nhận góp ý đang được kết nối. Bạn vui lòng thử lại sau nhé!',
      },
      { status: 503 }
    );
  }

  const secret = process.env.FEEDBACK_WEBHOOK_SECRET?.trim();

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: sanitizeSheetCell(name),
        phone: sanitizeSheetCell(phone, true),
        content: sanitizeSheetCell(content),
        source: sanitizeSheetCell(source),
        ...(secret ? { secret } : {}),
      }),
      redirect: 'follow',
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      throw new Error(`Webhook responded with HTTP ${response.status}`);
    }

    // Apps Script sometimes returns JSON with text/plain or text/html redirect errors
    const rawText = await response.text();
    try {
      const parsed = JSON.parse(rawText) as { ok?: boolean; error?: string };
      if (parsed.ok === false) {
        return NextResponse.json(
          { ok: false, error: parsed.error || 'Không thể lưu góp ý lúc này.' },
          { status: 502 }
        );
      }
    } catch {
      // Non-JSON 200 response from Apps Script is treated as success only if not an error page
      if (rawText.includes('ScriptError') || rawText.includes('Exception:')) {
        throw new Error('Apps Script returned an error page');
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/feedback] Failed to forward feedback:', err);
    return NextResponse.json(
      {
        ok: false,
        error: 'Chưa gửi được góp ý do lỗi kết nối. Bạn vui lòng thử lại sau giây lát!',
      },
      { status: 502 }
    );
  }
}
