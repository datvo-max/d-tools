import {
  AlignmentType,
  BorderStyle,
  Document,
  Header,
  LineRuleType,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import {
  cmToTwip,
  DOC_TYPE_LABELS,
  formatNd30Date,
  mmToTwip,
  type Nd30DocumentDraft,
  type Nd30PageSettings,
} from './specs';

const FONT = 'Times New Roman';
const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' } as const;
const NO_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
  insideHorizontal: NO_BORDER,
  insideVertical: NO_BORDER,
} as const;
const CELL_NO_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
} as const;

function buildRuleLine(widthPercent = 40): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 20, after: 80, line: 120, lineRule: LineRuleType.EXACT },
    children: [
      new TextRun({
        text: '\u00a0',
        font: FONT,
        size: 6,
      }),
    ],
    border: {
      top: {
        style: BorderStyle.SINGLE,
        size: 6,
        space: 1,
        color: '000000',
      },
    },
    indent: {
      left: Math.round(((100 - widthPercent) / 2) * 35),
      right: Math.round(((100 - widthPercent) / 2) * 35),
    },
  });
}

function buildPageNumberHeader(sizePt: 13 | 14): Header {
  return new Header({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 0 },
        children: [
          new TextRun({
            children: [PageNumber.CURRENT],
            font: FONT,
            size: sizePt * 2,
            color: '000000',
          }),
        ],
      }),
    ],
  });
}

export async function buildNd30DocxBlob(
  draft: Nd30DocumentDraft,
  settings: Nd30PageSettings
): Promise<Blob> {
  const docMeta = DOC_TYPE_LABELS[draft.docType];
  const bodySize = settings.bodyFontSizePt * 2;
  const lineTwip = Math.round(settings.lineSpacing * 240);
  const indentTwip = cmToTwip(settings.firstLineIndentCm);
  const afterTwip = settings.spacingAfterPt * 20;

  const leftHeaderChildren: Paragraph[] = [];
  if (draft.parentOrg.trim()) {
    leftHeaderChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 20 },
        children: [
          new TextRun({
            text: draft.parentOrg.trim().toUpperCase(),
            font: FONT,
            size: 24, // 12pt
            color: '000000',
          }),
        ],
      })
    );
  }
  leftHeaderChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
      children: [
        new TextRun({
          text: (draft.issuingOrg.trim() || 'TÊN CƠ QUAN BAN HÀNH').toUpperCase(),
          font: FONT,
          size: 24, // 12pt
          bold: true,
          color: '000000',
        }),
      ],
    }),
    buildRuleLine(42),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 60, after: 40 },
      children: [
        new TextRun({
          text: `Số: ${draft.docNumber.trim() || '.../...'}`,
          font: FONT,
          size: 26, // 13pt
          color: '000000',
        }),
      ],
    })
  );

  if (draft.docType === 'cong-van' && draft.subject.trim()) {
    const subj = draft.subject.trim();
    leftHeaderChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 20, after: 0 },
        children: [
          new TextRun({
            text: /^v\/v/i.test(subj) ? subj : `V/v ${subj}`,
            font: FONT,
            size: 24, // 12pt
            color: '000000',
          }),
        ],
      })
    );
  }

  const rightHeaderChildren: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 20 },
      children: [
        new TextRun({
          text: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
          font: FONT,
          size: 24, // 12pt
          bold: true,
          color: '000000',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
      children: [
        new TextRun({
          text: 'Độc lập - Tự do - Hạnh phúc',
          font: FONT,
          size: 26, // 13pt
          bold: true,
          color: '000000',
        }),
      ],
    }),
    buildRuleLine(64),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 60, after: 0 },
      children: [
        new TextRun({
          text: formatNd30Date(draft.place, draft.date),
          font: FONT,
          size: 26, // 13pt
          italics: true,
          color: '000000',
        }),
      ],
    }),
  ];

  const headerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 42, type: WidthType.PERCENTAGE },
            borders: CELL_NO_BORDERS,
            margins: { top: 0, bottom: 0, left: 0, right: 120 },
            children: leftHeaderChildren,
          }),
          new TableCell({
            width: { size: 58, type: WidthType.PERCENTAGE },
            borders: CELL_NO_BORDERS,
            margins: { top: 0, bottom: 0, left: 120, right: 0 },
            children: rightHeaderChildren,
          }),
        ],
      }),
    ],
  });

  const bodyBlocks: Array<Paragraph | Table> = [headerTable];

  if (draft.docType !== 'cong-van') {
    bodyBlocks.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 280, after: 40 },
        children: [
          new TextRun({
            text: docMeta.heading,
            font: FONT,
            size: 28, // 14pt bold uppercase
            bold: true,
            color: '000000',
          }),
        ],
      })
    );
    if (draft.subject.trim()) {
      bodyBlocks.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 0, after: 40 },
          children: [
            new TextRun({
              text: draft.subject.trim(),
              font: FONT,
              size: bodySize,
              bold: true,
              color: '000000',
            }),
          ],
        }),
        buildRuleLine(28)
      );
    }
  } else {
    bodyBlocks.push(new Paragraph({ spacing: { before: 180, after: 60 }, children: [] }));
  }

  // Kính gửi
  const recipients = draft.recipients
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (recipients.length === 1) {
    bodyBlocks.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 180, line: lineTwip, lineRule: LineRuleType.AUTO },
        children: [
          new TextRun({
            text: `Kính gửi: ${recipients[0].replace(/^-\s*/, '')}.`,
            font: FONT,
            size: bodySize,
            color: '000000',
          }),
        ],
      })
    );
  } else if (recipients.length > 1) {
    bodyBlocks.push(
      new Paragraph({
        alignment: AlignmentType.LEFT,
        indent: { left: cmToTwip(3.0) },
        spacing: { before: 60, after: 40, line: lineTwip, lineRule: LineRuleType.AUTO },
        children: [
          new TextRun({
            text: 'Kính gửi:',
            font: FONT,
            size: bodySize,
            color: '000000',
          }),
        ],
      })
    );
    recipients.forEach((rec, idx) => {
      const suffix = idx === recipients.length - 1 ? '.' : ';';
      const cleaned = rec.replace(/^-\s*/, '').replace(/[;.]$/, '');
      bodyBlocks.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          indent: { left: cmToTwip(4.2) },
          spacing: { before: 0, after: idx === recipients.length - 1 ? 180 : 40, line: lineTwip, lineRule: LineRuleType.AUTO },
          children: [
            new TextRun({
              text: `- ${cleaned}${suffix}`,
              font: FONT,
              size: bodySize,
              color: '000000',
            }),
          ],
        })
      );
    });
  }

  // Main body paragraphs
  const contentParagraphs = draft.body
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  for (const para of contentParagraphs) {
    const isDecisionHeading = /^QUYẾT ĐỊNH:$/.test(para);
    if (isDecisionHeading) {
      bodyBlocks.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 120, after: 120, line: lineTwip, lineRule: LineRuleType.AUTO },
          children: [
            new TextRun({
              text: para,
              font: FONT,
              size: bodySize,
              bold: true,
              color: '000000',
            }),
          ],
        })
      );
      continue;
    }

    const articleMatch = /^(Điều\s+\d+\.)\s*(.*)$/.exec(para);
    if (articleMatch) {
      bodyBlocks.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          indent: { firstLine: indentTwip },
          spacing: { before: 0, after: afterTwip, line: lineTwip, lineRule: LineRuleType.AUTO },
          children: [
            new TextRun({
              text: `${articleMatch[1]} `,
              font: FONT,
              size: bodySize,
              bold: true,
              color: '000000',
            }),
            new TextRun({
              text: articleMatch[2],
              font: FONT,
              size: bodySize,
              color: '000000',
            }),
          ],
        })
      );
      continue;
    }

    bodyBlocks.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        indent: { firstLine: indentTwip },
        spacing: { before: 0, after: afterTwip, line: lineTwip, lineRule: LineRuleType.AUTO },
        children: [
          new TextRun({
            text: para,
            font: FONT,
            size: bodySize,
            color: '000000',
          }),
        ],
      })
    );
  }

  // Signature + Nơi nhận footer block
  const ccLines = draft.ccList
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const leftFooterChildren: Paragraph[] = [
    new Paragraph({
      spacing: { before: 0, after: 40 },
      children: [
        new TextRun({
          text: 'Nơi nhận:',
          font: FONT,
          size: 24, // 12pt bold italic
          bold: true,
          italics: true,
          color: '000000',
        }),
      ],
    }),
    ...(ccLines.length > 0 ? ccLines : ['Như trên;', 'Lưu: VT.']).map(
      (line) =>
        new Paragraph({
          spacing: { before: 0, after: 20, line: 220, lineRule: LineRuleType.AUTO },
          children: [
            new TextRun({
              text: line.startsWith('-') ? line : `- ${line}`,
              font: FONT,
              size: 22, // 11pt
              color: '000000',
            }),
          ],
        })
    ),
  ];

  const rightFooterChildren: Paragraph[] = [];
  if (draft.signerAuthority.trim()) {
    rightFooterChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 0 },
        children: [
          new TextRun({
            text: draft.signerAuthority.trim().toUpperCase(),
            font: FONT,
            size: bodySize,
            bold: true,
            color: '000000',
          }),
        ],
      })
    );
  }
  rightFooterChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
      children: [
        new TextRun({
          text: (draft.signerTitle.trim() || 'CHỨC VỤ NGƯỜI KÝ').toUpperCase(),
          font: FONT,
          size: bodySize,
          bold: true,
          color: '000000',
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 640, after: 0 }, children: [] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
      children: [
        new TextRun({
          text: draft.signerName.trim() || 'Họ và tên',
          font: FONT,
          size: bodySize,
          bold: true,
          color: '000000',
        }),
      ],
    })
  );

  bodyBlocks.push(
    new Paragraph({ spacing: { before: 240, after: 0 }, children: [] }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: NO_BORDERS,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              borders: CELL_NO_BORDERS,
              children: leftFooterChildren,
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              borders: CELL_NO_BORDERS,
              children: rightFooterChildren,
            }),
          ],
        }),
      ],
    })
  );

  const doc = new Document({
    creator: 'D-Tools',
    description: 'Văn bản hành chính chuẩn hóa theo Nghị định 30/2020/NĐ-CP',
    sections: [
      {
        properties: {
          titlePage: settings.includePageNumbers,
          page: {
            size: {
              width: 11906, // A4 210mm
              height: 16838, // A4 297mm
            },
            margin: {
              top: mmToTwip(settings.topMm),
              bottom: mmToTwip(settings.bottomMm),
              left: mmToTwip(settings.leftMm),
              right: mmToTwip(settings.rightMm),
              header: mmToTwip(10),
              footer: mmToTwip(10),
            },
          },
        },
        headers: settings.includePageNumbers
          ? {
              first: new Header({ children: [new Paragraph({ children: [] })] }),
              default: buildPageNumberHeader(settings.pageNumberSizePt),
            }
          : undefined,
        children: bodyBlocks,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function buildPlainTextDocxBlob(
  text: string,
  settings: Nd30PageSettings
): Promise<Blob> {
  const bodySize = settings.bodyFontSizePt * 2;
  const lineTwip = Math.round(settings.lineSpacing * 240);
  const indentTwip = cmToTwip(settings.firstLineIndentCm);
  const afterTwip = settings.spacingAfterPt * 20;

  const lines = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const paragraphs = lines.map(
    (line) =>
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        indent: line.startsWith('-') ? undefined : { firstLine: indentTwip },
        spacing: { before: 0, after: afterTwip, line: lineTwip, lineRule: LineRuleType.AUTO },
        children: [
          new TextRun({
            text: line,
            font: FONT,
            size: bodySize,
            color: '000000',
          }),
        ],
      })
  );

  const doc = new Document({
    creator: 'D-Tools',
    sections: [
      {
        properties: {
          titlePage: settings.includePageNumbers,
          page: {
            size: { width: 11906, height: 16838 },
            margin: {
              top: mmToTwip(settings.topMm),
              bottom: mmToTwip(settings.bottomMm),
              left: mmToTwip(settings.leftMm),
              right: mmToTwip(settings.rightMm),
              header: mmToTwip(10),
              footer: mmToTwip(10),
            },
          },
        },
        headers: settings.includePageNumbers
          ? {
              first: new Header({ children: [new Paragraph({ children: [] })] }),
              default: buildPageNumberHeader(settings.pageNumberSizePt),
            }
          : undefined,
        children: paragraphs.length > 0 ? paragraphs : [new Paragraph({ children: [] })],
      },
    ],
  });

  return Packer.toBlob(doc);
}
