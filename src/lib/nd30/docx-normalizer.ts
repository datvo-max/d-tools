'use client';

import JSZip from 'jszip';
import { cmToTwip, mmToTwip, twipToMm, type Nd30PageSettings } from './specs';
import { normalizeNd30Line } from './text-normalizer';
import { stripExtension } from '@/lib/pdf/common';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const REL_NS = 'http://schemas.openxmlformats.org/package/2006/relationships';
const CT_NS = 'http://schemas.openxmlformats.org/package/2006/content-types';
const HEADER_REL_TYPE =
  'http://schemas.openxmlformats.org/officeDocument/2006/relationships/header';
const HEADER_CONTENT_TYPE =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml';

export interface DocxNormalizeOptions {
  settings: Nd30PageSettings;
  forceBlackText: boolean;
  normalizeBodyIndent: boolean;
  justifyBody: boolean;
  normalizeTextContent: boolean;
}

export interface DocxAuditItem {
  label: string;
  before: string;
  after: string;
  changed: boolean;
}

export interface DocxNormalizeReport {
  blob: Blob;
  filename: string;
  originalSize: number;
  outputSize: number;
  paragraphsUpdated: number;
  runsFontUpdated: number;
  textFixesCount: number;
  audits: DocxAuditItem[];
}

function getW(parent: Element, localName: string): Element | null {
  return parent.getElementsByTagNameNS(W_NS, localName)[0] ?? null;
}

function ensureW(doc: XMLDocument, parent: Element, localName: string): Element {
  const existing = Array.from(parent.childNodes).find(
    (n): n is Element =>
      n.nodeType === 1 && (n as Element).namespaceURI === W_NS && (n as Element).localName === localName
  );
  if (existing) return existing;
  const el = doc.createElementNS(W_NS, `w:${localName}`);
  parent.appendChild(el);
  return el;
}

function setWAttr(el: Element, localName: string, value: string) {
  el.setAttributeNS(W_NS, `w:${localName}`, value);
}

function getParagraphText(p: Element): string {
  const nodes = p.getElementsByTagNameNS(W_NS, 't');
  let out = '';
  for (let i = 0; i < nodes.length; i++) {
    out += nodes[i].textContent ?? '';
  }
  return out;
}

function isInsideTable(node: Element): boolean {
  let curr: Node | null = node.parentNode;
  while (curr) {
    if (curr.nodeType === 1 && (curr as Element).localName === 'tbl') return true;
    curr = curr.parentNode;
  }
  return false;
}

function getParagraphAlignment(p: Element): string | null {
  const pPr = getW(p, 'pPr');
  if (!pPr) return null;
  const jc = getW(pPr, 'jc');
  return jc ? jc.getAttributeNS(W_NS, 'val') || jc.getAttribute('w:val') : null;
}

function shouldFormatAsBodyParagraph(p: Element, text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (isInsideTable(p)) return false;

  const jc = getParagraphAlignment(p);
  if (jc === 'center' || jc === 'right') return false;

  // Skip short administrative headers/labels
  if (/^(CỘNG HÒA|Độc lập|Số:|Kính gửi|Nơi nhận|QUYẾT ĐỊNH|THÔNG BÁO|TỜ TRÌNH|BÁO CÁO|BIÊN BẢN|KẾ HOẠCH|CHƯƠNG TRÌNH|MẪU)/i.test(trimmed)) {
    return false;
  }
  // Skip short uppercase headings
  if (trimmed.length < 70 && trimmed === trimmed.toUpperCase() && /[A-ZÀ-Ỹ]/.test(trimmed)) {
    return false;
  }
  // Skip short standalone label lines like "PHỤ LỤC" or "I. MỤC ĐÍCH"
  if (trimmed.length < 40 && !/[.;:]$/.test(trimmed)) {
    return false;
  }
  return true;
}

function detectSpecialFontSizeHalfPt(text: string, defaultBodyPt: 13 | 14): number | null {
  const trimmed = text.trim();
  if (/^CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM$/i.test(trimmed)) return 24; // 12pt
  if (/^Độc lập\s*[-–—]\s*Tự do\s*[-–—]\s*Hạnh phúc$/i.test(trimmed)) return 26; // 13pt
  if (/^Số:\s*/i.test(trimmed)) return 26; // 13pt
  if (/^V\/v\s+/i.test(trimmed)) return 24; // 12pt
  if (/^Nơi nhận\s*:?$/i.test(trimmed)) return 24; // 12pt bold italic
  return defaultBodyPt * 2;
}

function buildHeaderXml(pageNumberSizePt: 13 | 14, showPageNumber: boolean): string {
  const sz = pageNumberSizePt * 2;
  if (!showPageNumber) {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="${W_NS}"><w:p><w:pPr><w:jc w:val="center"/></w:pPr></w:p></w:hdr>`;
  }
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="${W_NS}">
  <w:p>
    <w:pPr>
      <w:jc w:val="center"/>
      <w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>
        <w:color w:val="000000"/>
        <w:sz w:val="${sz}"/>
        <w:szCs w:val="${sz}"/>
      </w:rPr>
      <w:fldChar w:fldCharType="begin"/>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>
        <w:color w:val="000000"/>
        <w:sz w:val="${sz}"/>
        <w:szCs w:val="${sz}"/>
      </w:rPr>
      <w:instrText xml:space="preserve"> PAGE </w:instrText>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>
        <w:color w:val="000000"/>
        <w:sz w:val="${sz}"/>
        <w:szCs w:val="${sz}"/>
      </w:rPr>
      <w:fldChar w:fldCharType="separate"/>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>
        <w:color w:val="000000"/>
        <w:sz w:val="${sz}"/>
        <w:szCs w:val="${sz}"/>
      </w:rPr>
      <w:t>2</w:t>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>
        <w:color w:val="000000"/>
        <w:sz w:val="${sz}"/>
        <w:szCs w:val="${sz}"/>
      </w:rPr>
      <w:fldChar w:fldCharType="end"/>
    </w:r>
  </w:p>
</w:hdr>`;
}

export async function normalizeDocxFile(
  file: File,
  options: DocxNormalizeOptions
): Promise<DocxNormalizeReport> {
  const { settings } = options;
  const rawBytes = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(rawBytes);

  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) {
    throw new Error('Tệp không phải tài liệu Word (.docx) hợp lệ.');
  }

  const parser = new DOMParser();
  const serializer = new XMLSerializer();

  const docXml = parser.parseFromString(await docXmlFile.async('string'), 'application/xml');
  if (docXml.getElementsByTagName('parsererror').length > 0) {
    throw new Error('Không đọc được cấu trúc XML của tệp .docx.');
  }

  const audits: DocxAuditItem[] = [];
  const fontSet = new Set<string>();
  let runsFontUpdated = 0;
  let paragraphsUpdated = 0;
  let textFixesCount = 0;

  /* 1. Standardize page size & margins in every sectPr */
  const sectPrList = Array.from(docXml.getElementsByTagNameNS(W_NS, 'sectPr'));
  const targetTop = mmToTwip(settings.topMm);
  const targetBottom = mmToTwip(settings.bottomMm);
  const targetLeft = mmToTwip(settings.leftMm);
  const targetRight = mmToTwip(settings.rightMm);
  const a4W = 11906;
  const a4H = 16838;

  let beforePaper = 'Không rõ';
  let beforeMargins = 'Không rõ';
  let paperChanged = false;
  let marginChanged = false;

  for (const sectPr of sectPrList) {
    const pgSz = ensureW(docXml, sectPr, 'pgSz');
    const oldW = Number(pgSz.getAttributeNS(W_NS, 'w') || pgSz.getAttribute('w:w') || 0);
    const oldH = Number(pgSz.getAttributeNS(W_NS, 'h') || pgSz.getAttribute('w:h') || 0);
    const orient = pgSz.getAttributeNS(W_NS, 'orient') || pgSz.getAttribute('w:orient');
    if (oldW > 0 && oldH > 0) {
      beforePaper = `${twipToMm(oldW)} × ${twipToMm(oldH)} mm`;
    }
    const isLandscape = orient === 'landscape' || oldW > oldH;
    const nextW = isLandscape ? a4H : a4W;
    const nextH = isLandscape ? a4W : a4H;
    if (Math.abs(oldW - nextW) > 60 || Math.abs(oldH - nextH) > 60) {
      paperChanged = true;
    }
    setWAttr(pgSz, 'w', String(nextW));
    setWAttr(pgSz, 'h', String(nextH));

    const pgMar = ensureW(docXml, sectPr, 'pgMar');
    const oldT = Number(pgMar.getAttributeNS(W_NS, 'top') || pgMar.getAttribute('w:top') || 0);
    const oldB = Number(pgMar.getAttributeNS(W_NS, 'bottom') || pgMar.getAttribute('w:bottom') || 0);
    const oldL = Number(pgMar.getAttributeNS(W_NS, 'left') || pgMar.getAttribute('w:left') || 0);
    const oldR = Number(pgMar.getAttributeNS(W_NS, 'right') || pgMar.getAttribute('w:right') || 0);
    if (oldT || oldB || oldL || oldR) {
      beforeMargins = `${twipToMm(oldT)}/${twipToMm(oldB)}/${twipToMm(oldL)}/${twipToMm(oldR)} mm`;
    }
    if (
      Math.abs(oldT - targetTop) > 40 ||
      Math.abs(oldB - targetBottom) > 40 ||
      Math.abs(oldL - targetLeft) > 40 ||
      Math.abs(oldR - targetRight) > 40
    ) {
      marginChanged = true;
    }
    setWAttr(pgMar, 'top', String(targetTop));
    setWAttr(pgMar, 'bottom', String(targetBottom));
    setWAttr(pgMar, 'left', String(targetLeft));
    setWAttr(pgMar, 'right', String(targetRight));
    setWAttr(pgMar, 'header', String(mmToTwip(10)));
    setWAttr(pgMar, 'footer', String(mmToTwip(10)));
  }

  audits.push({
    label: 'Khổ giấy (T/D/Tr/P)',
    before: `${beforePaper}`,
    after: 'A4 (210 × 297 mm)',
    changed: paperChanged,
  });
  audits.push({
    label: 'Lề trang (Trên/Dưới/Trái/Phải)',
    before: beforeMargins,
    after: `${settings.topMm}/${settings.bottomMm}/${settings.leftMm}/${settings.rightMm} mm`,
    changed: marginChanged,
  });

  /* 2. Standardize paragraphs & runs */
  const paragraphs = Array.from(docXml.getElementsByTagNameNS(W_NS, 'p'));
  const targetLine = String(Math.round(settings.lineSpacing * 240));
  const targetAfter = String(settings.spacingAfterPt * 20);
  const targetIndent = String(cmToTwip(settings.firstLineIndentCm));

  for (const p of paragraphs) {
    const rawText = getParagraphText(p);
    const trimmed = rawText.trim();
    const isBody = shouldFormatAsBodyParagraph(p, rawText);

    if (trimmed) {
      const pPr = ensureW(docXml, p, 'pPr');
      const spacing = ensureW(docXml, pPr, 'spacing');
      const oldLine = spacing.getAttributeNS(W_NS, 'line') || spacing.getAttribute('w:line');
      if (isBody) {
        setWAttr(spacing, 'line', targetLine);
        setWAttr(spacing, 'lineRule', 'auto');
        const oldAfter = Number(spacing.getAttributeNS(W_NS, 'after') || spacing.getAttribute('w:after') || 0);
        if (oldAfter < settings.spacingAfterPt * 20) {
          setWAttr(spacing, 'after', targetAfter);
        }
        if (options.justifyBody) {
          const jc = ensureW(docXml, pPr, 'jc');
          setWAttr(jc, 'val', 'both');
        }
        if (options.normalizeBodyIndent && !trimmed.startsWith('-')) {
          const ind = ensureW(docXml, pPr, 'ind');
          setWAttr(ind, 'firstLine', targetIndent);
        }
        paragraphsUpdated++;
      } else if (!oldLine) {
        setWAttr(spacing, 'line', '240');
        setWAttr(spacing, 'lineRule', 'auto');
      }
    }

    const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
    const targetHalfPt = detectSpecialFontSizeHalfPt(rawText, settings.bodyFontSizePt);

    for (const r of runs) {
      const rPr = ensureW(docXml, r, 'rPr');
      const rFonts = ensureW(docXml, rPr, 'rFonts');
      const prevFont =
        rFonts.getAttributeNS(W_NS, 'ascii') ||
        rFonts.getAttribute('w:ascii') ||
        '';
      if (prevFont) fontSet.add(prevFont);

      setWAttr(rFonts, 'ascii', 'Times New Roman');
      setWAttr(rFonts, 'hAnsi', 'Times New Roman');
      setWAttr(rFonts, 'cs', 'Times New Roman');
      setWAttr(rFonts, 'eastAsia', 'Times New Roman');
      runsFontUpdated++;

      if (options.forceBlackText) {
        const color = ensureW(docXml, rPr, 'color');
        setWAttr(color, 'val', '000000');
      }

      if (isBody && targetHalfPt) {
        const sz = ensureW(docXml, rPr, 'sz');
        const szCs = ensureW(docXml, rPr, 'szCs');
        setWAttr(sz, 'val', String(targetHalfPt));
        setWAttr(szCs, 'val', String(targetHalfPt));
      }

      if (options.normalizeTextContent) {
        const tNodes = Array.from(r.getElementsByTagNameNS(W_NS, 't'));
        for (const t of tNodes) {
          const oldVal = t.textContent ?? '';
          if (!oldVal.trim()) continue;
          // Preserve leading/trailing single whitespace between adjacent runs
          const leadingSpace = /^\s/.test(oldVal) ? ' ' : '';
          const trailingSpace = /\s$/.test(oldVal) ? ' ' : '';
          const norm = normalizeNd30Line(oldVal, { fixBullets: false });
          if (norm.stats.datesFixed || norm.stats.mottoFixed || norm.stats.punctuationFixed || norm.stats.multiSpacesFixed) {
            const nextVal = `${leadingSpace}${norm.text}${trailingSpace}`;
            if (nextVal !== oldVal) {
              t.textContent = nextVal;
              t.setAttribute('xml:space', 'preserve');
              textFixesCount +=
                norm.stats.datesFixed +
                norm.stats.mottoFixed +
                norm.stats.punctuationFixed +
                norm.stats.multiSpacesFixed;
            }
          }
        }
      }
    }
  }

  const prevFonts = Array.from(fontSet).filter(Boolean);
  audits.push({
    label: 'Phông chữ văn bản',
    before: prevFonts.length > 0 ? prevFonts.slice(0, 3).join(', ') : 'Mặc định Word',
    after: 'Times New Roman (Unicode)',
    changed: prevFonts.some((f) => f.toLowerCase() !== 'times new roman') || prevFonts.length === 0,
  });
  audits.push({
    label: 'Căn chỉnh & giãn dòng đoạn chính',
    before: 'Theo tệp gốc',
    after: `${paragraphsUpdated} đoạn (${settings.bodyFontSizePt}pt · ${settings.lineSpacing} lines · lùi ${settings.firstLineIndentCm} cm)`,
    changed: paragraphsUpdated > 0,
  });
  if (options.normalizeTextContent) {
    audits.push({
      label: 'Chuẩn hóa dấu câu / ngày tháng / Quốc hiệu',
      before: textFixesCount > 0 ? `${textFixesCount} vị trí chưa chuẩn` : 'Không phát hiện lỗi rõ ràng',
      after: textFixesCount > 0 ? `Đã tự sửa ${textFixesCount} vị trí` : 'Giữ nguyên',
      changed: textFixesCount > 0,
    });
  }

  /* 3. Update word/styles.xml defaults to Times New Roman */
  const stylesFile = zip.file('word/styles.xml');
  if (stylesFile) {
    const stylesXml = parser.parseFromString(await stylesFile.async('string'), 'application/xml');
    if (stylesXml.getElementsByTagName('parsererror').length === 0) {
      const fonts = Array.from(stylesXml.getElementsByTagNameNS(W_NS, 'rFonts'));
      for (const rf of fonts) {
        setWAttr(rf, 'ascii', 'Times New Roman');
        setWAttr(rf, 'hAnsi', 'Times New Roman');
        setWAttr(rf, 'cs', 'Times New Roman');
        setWAttr(rf, 'eastAsia', 'Times New Roman');
        rf.removeAttributeNS(W_NS, 'asciiTheme');
        rf.removeAttributeNS(W_NS, 'hAnsiTheme');
        rf.removeAttributeNS(W_NS, 'csTheme');
        rf.removeAttributeNS(W_NS, 'eastAsiaTheme');
      }
      const docDefaults = getW(stylesXml.documentElement, 'docDefaults');
      if (docDefaults) {
        const rPrDef = ensureW(stylesXml, ensureW(stylesXml, docDefaults, 'rPrDefault'), 'rPr');
        const rf = ensureW(stylesXml, rPrDef, 'rFonts');
        setWAttr(rf, 'ascii', 'Times New Roman');
        setWAttr(rf, 'hAnsi', 'Times New Roman');
        setWAttr(rf, 'cs', 'Times New Roman');
        setWAttr(rf, 'eastAsia', 'Times New Roman');
        const sz = ensureW(stylesXml, rPrDef, 'sz');
        const szCs = ensureW(stylesXml, rPrDef, 'szCs');
        setWAttr(sz, 'val', String(settings.bodyFontSizePt * 2));
        setWAttr(szCs, 'val', String(settings.bodyFontSizePt * 2));
      }
      zip.file('word/styles.xml', serializer.serializeToString(stylesXml));
    }
  }

  /* 4. Add centered top page numbers (hidden on page 1 via w:titlePg) */
  if (settings.includePageNumbers && sectPrList.length > 0) {
    const defaultHdrName = 'headerND30.xml';
    const firstHdrName = 'headerND30First.xml';
    zip.file(`word/${defaultHdrName}`, buildHeaderXml(settings.pageNumberSizePt, true));
    zip.file(`word/${firstHdrName}`, buildHeaderXml(settings.pageNumberSizePt, false));

    // Update relationships
    const relsPath = 'word/_rels/document.xml.rels';
    const relsFile = zip.file(relsPath);
    const relsXml = parser.parseFromString(
      relsFile
        ? await relsFile.async('string')
        : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${REL_NS}"></Relationships>`,
      'application/xml'
    );
    const existingRels = Array.from(relsXml.getElementsByTagNameNS(REL_NS, 'Relationship'));
    const nextRelId = (prefix: string) => {
      let i = 1;
      const used = new Set(existingRels.map((el) => el.getAttribute('Id') || ''));
      while (used.has(`${prefix}${i}`)) i++;
      used.add(`${prefix}${i}`);
      return `${prefix}${i}`;
    };

    const ensureRel = (target: string, fallbackPrefix: string): string => {
      const match = existingRels.find((el) => el.getAttribute('Target') === target);
      if (match) return match.getAttribute('Id') || '';
      const rel = relsXml.createElementNS(REL_NS, 'Relationship');
      const id = nextRelId(fallbackPrefix);
      rel.setAttribute('Id', id);
      rel.setAttribute('Type', HEADER_REL_TYPE);
      rel.setAttribute('Target', target);
      relsXml.documentElement.appendChild(rel);
      existingRels.push(rel);
      return id;
    };

    const defaultRid = ensureRel(defaultHdrName, 'rIdND30D');
    const firstRid = ensureRel(firstHdrName, 'rIdND30F');
    zip.file(relsPath, serializer.serializeToString(relsXml));

    // Update [Content_Types].xml
    const ctFile = zip.file('[Content_Types].xml');
    if (ctFile) {
      const ctXml = parser.parseFromString(await ctFile.async('string'), 'application/xml');
      const overrides = Array.from(ctXml.getElementsByTagNameNS(CT_NS, 'Override'));
      for (const name of [defaultHdrName, firstHdrName]) {
        const partName = `/word/${name}`;
        if (!overrides.some((o) => o.getAttribute('PartName') === partName)) {
          const ov = ctXml.createElementNS(CT_NS, 'Override');
          ov.setAttribute('PartName', partName);
          ov.setAttribute('ContentType', HEADER_CONTENT_TYPE);
          ctXml.documentElement.appendChild(ov);
        }
      }
      zip.file('[Content_Types].xml', serializer.serializeToString(ctXml));
    }

    // Attach header references to first/last sectPr
    const primarySect = sectPrList[0];
    // Remove previous headerReference tags to avoid duplicate conflicting headers
    for (const oldRef of Array.from(primarySect.getElementsByTagNameNS(W_NS, 'headerReference'))) {
      oldRef.parentNode?.removeChild(oldRef);
    }
    const refDefault = docXml.createElementNS(W_NS, 'w:headerReference');
    refDefault.setAttributeNS(W_NS, 'w:type', 'default');
    refDefault.setAttributeNS(R_NS, 'r:id', defaultRid);

    const refFirst = docXml.createElementNS(W_NS, 'w:headerReference');
    refFirst.setAttributeNS(W_NS, 'w:type', 'first');
    refFirst.setAttributeNS(R_NS, 'r:id', firstRid);

    primarySect.insertBefore(refFirst, primarySect.firstChild);
    primarySect.insertBefore(refDefault, primarySect.firstChild);
    ensureW(docXml, primarySect, 'titlePg');

    audits.push({
      label: 'Đánh số trang',
      before: 'Theo tệp gốc',
      after: `Giữa lề trên, ${settings.pageNumberSizePt}pt, ẩn trang 1`,
      changed: true,
    });
  }

  zip.file('word/document.xml', serializer.serializeToString(docXml));

  const outBlob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });

  return {
    blob: outBlob,
    filename: `${stripExtension(file.name)}-chuan-ND30.docx`,
    originalSize: file.size,
    outputSize: outBlob.size,
    paragraphsUpdated,
    runsFontUpdated,
    textFixesCount,
    audits,
  };
}
