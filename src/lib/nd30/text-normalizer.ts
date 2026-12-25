export interface TextNormalizeStats {
  multiSpacesFixed: number;
  punctuationFixed: number;
  datesFixed: number;
  mottoFixed: number;
  bulletsFixed: number;
  quotesParensFixed: number;
  emptyLinesCollapsed: number;
  totalFixes: number;
}

export interface TextNormalizeResult {
  text: string;
  stats: TextNormalizeStats;
}

function countDiff(before: string, after: string): number {
  return before === after ? 0 : 1;
}

/**
 * Normalize a single text segment/paragraph strictly per Nghị định 30/2020/NĐ-CP conventions:
 * - Extra whitespace cleanup (keeps non-breaking / single spaces tidy)
 * - Punctuation spacing cleanup
 * - Date zero-padding: day < 10 -> 01..09; month 1, 2 -> 01, 02; month 3..9 -> 3..9 (no leading 0)
 * - Quốc hiệu & Tiêu ngữ spelling/dash standardization
 */
export function normalizeNd30Line(
  input: string,
  options: {
    fixSpaces?: boolean;
    fixPunctuation?: boolean;
    fixDates?: boolean;
    fixMotto?: boolean;
    fixBullets?: boolean;
  } = {}
): { text: string; stats: Omit<TextNormalizeStats, 'emptyLinesCollapsed' | 'totalFixes'> } {
  const fixSpaces = options.fixSpaces ?? true;
  const fixPunctuation = options.fixPunctuation ?? true;
  const fixDates = options.fixDates ?? true;
  const fixMotto = options.fixMotto ?? true;
  const fixBullets = options.fixBullets ?? true;

  let text = input;
  let multiSpacesFixed = 0;
  let punctuationFixed = 0;
  let datesFixed = 0;
  let mottoFixed = 0;
  let bulletsFixed = 0;
  let quotesParensFixed = 0;

  if (fixSpaces) {
    const trimmed = text.replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').trim();
    if (trimmed !== text) multiSpacesFixed += countDiff(text, trimmed);
    text = trimmed;
  }

  if (fixBullets) {
    const bulletReplaced = text.replace(/^[•●▪▫–—*+]\s+/, '- ').replace(/^-([^\s\d-])/, '- $1');
    if (bulletReplaced !== text) {
      bulletsFixed++;
      text = bulletReplaced;
    }
  }

  if (fixPunctuation) {
    const beforeP = text;
    // Remove space before , . ; : ! ?
    text = text.replace(/\s+([,.;:!?])/g, '$1');
    // Ensure a single space after , ; : ! ? when followed by a letter (avoid URLs / times like 10:30 or 1,000)
    text = text.replace(/([,;:])([A-Za-zÀ-ỹĐđ])/g, '$1 $2');
    // Trim whitespace inside parentheses and brackets
    const beforeParen = text;
    text = text.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
    text = text.replace(/\[\s+/g, '[').replace(/\s+\]/g, ']');
    text = text.replace(/“\s+/g, '“').replace(/\s+”/g, '”');
    if (text !== beforeParen) quotesParensFixed++;
    if (text !== beforeP) punctuationFixed++;
  }

  if (fixMotto) {
    const beforeM = text;
    // Normalize Quốc hiệu casing if written on a line containing it
    if (/cộng\s*h[oò]a\s*xã\s*hội\s*chủ\s*nghĩa\s*việt\s*nam/i.test(text)) {
      text = text.replace(
        /cộng\s*h[oò]a\s*xã\s*hội\s*chủ\s*nghĩa\s*việt\s*nam/gi,
        'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM'
      );
    }
    // Normalize Tiêu ngữ wording & hyphens ("Độc lập - Tự do - Hạnh phúc")
    text = text.replace(
      /độc\s*lập\s*[-–—]\s*tự\s*do\s*[-–—]\s*hạnh\s*phúc/gi,
      'Độc lập - Tự do - Hạnh phúc'
    );
    // Normalize Nghị định 30 reference dash style ("30/2020/NĐ-CP")
    text = text.replace(/30\/2020\/nđ\s*[-–—]\s*cp/gi, '30/2020/NĐ-CP');
    if (text !== beforeM) mottoFixed++;
  }

  if (fixDates) {
    text = text.replace(
      /(ngày)\s+(\d{1,2})\s+(tháng)\s+(\d{1,2})\s+(năm)\s+(\d{4})/gi,
      (full, wDay: string, dStr: string, wMonth: string, mStr: string, wYear: string, yStr: string) => {
        const d = Number(dStr);
        const m = Number(mStr);
        if (d < 1 || d > 31 || m < 1 || m > 12) return full;
        const normalizedDay = d < 10 ? `0${d}` : String(d);
        // 30/2020/NĐ-CP: tháng 1 và tháng 2 phải có số 0 phía trước; tháng 3-12 KHÔNG có số 0
        const normalizedMonth = m === 1 || m === 2 ? `0${m}` : String(m);
        const replacement = `${wDay} ${normalizedDay} ${wMonth} ${normalizedMonth} ${wYear} ${yStr}`;
        if (replacement !== full) datesFixed++;
        return replacement;
      }
    );
  }

  return {
    text,
    stats: {
      multiSpacesFixed,
      punctuationFixed,
      datesFixed,
      mottoFixed,
      bulletsFixed,
      quotesParensFixed,
    },
  };
}

export function normalizeNd30Text(
  input: string,
  options?: Parameters<typeof normalizeNd30Line>[1]
): TextNormalizeResult {
  const normalizedNewlines = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rawLines = normalizedNewlines.split('\n');

  const stats: TextNormalizeStats = {
    multiSpacesFixed: 0,
    punctuationFixed: 0,
    datesFixed: 0,
    mottoFixed: 0,
    bulletsFixed: 0,
    quotesParensFixed: 0,
    emptyLinesCollapsed: 0,
    totalFixes: 0,
  };

  const outLines: string[] = [];
  let consecutiveBlank = 0;

  for (const rawLine of rawLines) {
    if (!rawLine.trim()) {
      consecutiveBlank++;
      if (consecutiveBlank === 1) {
        outLines.push('');
      } else {
        stats.emptyLinesCollapsed++;
      }
      continue;
    }
    consecutiveBlank = 0;
    const res = normalizeNd30Line(rawLine, options);
    outLines.push(res.text);
    stats.multiSpacesFixed += res.stats.multiSpacesFixed;
    stats.punctuationFixed += res.stats.punctuationFixed;
    stats.datesFixed += res.stats.datesFixed;
    stats.mottoFixed += res.stats.mottoFixed;
    stats.bulletsFixed += res.stats.bulletsFixed;
    stats.quotesParensFixed += res.stats.quotesParensFixed;
  }

  const finalText = outLines.join('\n').trim();
  stats.totalFixes =
    stats.multiSpacesFixed +
    stats.punctuationFixed +
    stats.datesFixed +
    stats.mottoFixed +
    stats.bulletsFixed +
    stats.quotesParensFixed +
    stats.emptyLinesCollapsed;

  return { text: finalText, stats };
}
