export type Nd30DocType = 'cong-van' | 'quyet-dinh' | 'thong-bao' | 'to-trinh';

export interface Nd30PageSettings {
  topMm: number; // 20 - 25
  bottomMm: number; // 20 - 25
  leftMm: number; // 30 - 35
  rightMm: number; // 15 - 20
  bodyFontSizePt: 13 | 14;
  lineSpacing: 1.15 | 1.25 | 1.3 | 1.5;
  spacingAfterPt: number; // >= 6
  firstLineIndentCm: 1.0 | 1.27;
  includePageNumbers: boolean;
  pageNumberSizePt: 13 | 14;
}

export const DEFAULT_ND30_SETTINGS: Nd30PageSettings = {
  topMm: 20,
  bottomMm: 20,
  leftMm: 30,
  rightMm: 15,
  bodyFontSizePt: 14,
  lineSpacing: 1.25,
  spacingAfterPt: 6,
  firstLineIndentCm: 1.27,
  includePageNumbers: true,
  pageNumberSizePt: 13,
};

export interface Nd30DocumentDraft {
  docType: Nd30DocType;
  parentOrg: string;
  issuingOrg: string;
  docNumber: string;
  place: string;
  date: string; // YYYY-MM-DD
  subject: string;
  recipients: string; // Each line is one recipient
  body: string; // Paragraphs separated by newline
  ccList: string; // Nơi nhận list, each line one entry
  signerAuthority: string; // e.g., KT. GIÁM ĐỐC / TM. ỦY BAN NHÂN DÂN
  signerTitle: string; // e.g., PHÓ GIÁM ĐỐC
  signerName: string;
}

export const DOC_TYPE_LABELS: Record<Nd30DocType, { label: string; heading: string; prefix: string }> = {
  'cong-van': { label: 'Công văn', heading: '', prefix: 'V/v' },
  'quyet-dinh': { label: 'Quyết định', heading: 'QUYẾT ĐỊNH', prefix: 'Về việc' },
  'thong-bao': { label: 'Thông báo', heading: 'THÔNG BÁO', prefix: 'Về việc' },
  'to-trinh': { label: 'Tờ trình', heading: 'TỜ TRÌNH', prefix: 'Về việc' },
};

export function createSampleDraft(docType: Nd30DocType = 'cong-van'): Nd30DocumentDraft {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}-${mm}-${dd}`;

  if (docType === 'quyet-dinh') {
    return {
      docType,
      parentOrg: 'UBND TỈNH / THÀNH PHỐ',
      issuingOrg: 'SỞ NỘI VỤ',
      docNumber: '125/QĐ-SNV',
      place: 'TP. Hồ Chí Minh',
      date: dateStr,
      subject: 'Về việc thành lập Tổ công tác chuyển đổi số năm 2026',
      recipients: '',
      body: [
        'Căn cứ Luật Tổ chức chính quyền địa phương ngày 19 tháng 6 năm 2015;',
        'Căn cứ Nghị định số 30/2020/NĐ-CP ngày 05 tháng 3 năm 2020 của Chính phủ về công tác văn thư;',
        'Theo đề nghị của Chánh Văn phòng Sở.',
        'QUYẾT ĐỊNH:',
        'Điều 1. Thành lập Tổ công tác chuyển đổi số năm 2026 gồm các ông, bà có tên trong danh sách kèm theo.',
        'Điều 2. Tổ công tác có nhiệm vụ tham mưu, triển khai các giải pháp số hóa quy trình làm việc và văn bản hành chính tại đơn vị.',
        'Điều 3. Chánh Văn phòng Sở, Trưởng các phòng chuyên môn và các cá nhân có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này./.',
      ].join('\n'),
      ccList: 'Như Điều 3;\nLưu: VT, VP.',
      signerAuthority: '',
      signerTitle: 'GIÁM ĐỐC',
      signerName: 'Nguyễn Văn A',
    };
  }

  if (docType === 'thong-bao') {
    return {
      docType,
      parentOrg: 'UBND QUẬN / HUYỆN',
      issuingOrg: 'VĂN PHÒNG',
      docNumber: '48/TB-VP',
      place: 'TP. Hồ Chí Minh',
      date: dateStr,
      subject: 'Về việc lịch nghỉ lễ và trực giải quyết công việc',
      recipients: '',
      body: [
        'Thực hiện kế hoạch công tác năm 2026, Văn phòng trân trọng thông báo lịch nghỉ và bố trí trực giải quyết công việc như sau:',
        '1. Thời gian nghỉ: Theo quy định hiện hành của Nhà nước và cơ quan chủ quản.',
        '2. Trong thời gian nghỉ, các bộ phận liên quan chủ động bố trí cán bộ trực để kịp thời xử lý công việc phát sinh, đảm bảo an toàn tài sản và phòng chống cháy nổ.',
        'Đề nghị các phòng, ban và toàn thể cán bộ, công chức, viên chức nghiêm túc thực hiện./.',
      ].join('\n'),
      ccList: 'Các phòng, ban trực thuộc;\nBan Lãnh đạo (để b/c);\nLưu: VT.',
      signerAuthority: 'TL. TRƯỞNG PHÒNG',
      signerTitle: 'PHÓ TRƯỞNG PHÒNG',
      signerName: 'Trần Thị B',
    };
  }

  if (docType === 'to-trinh') {
    return {
      docType,
      parentOrg: 'CƠ QUAN CHỦ QUẢN',
      issuingOrg: 'PHÒNG HÀNH CHÍNH - TỔNG HỢP',
      docNumber: '16/TTr-HCTH',
      place: 'TP. Hồ Chí Minh',
      date: dateStr,
      subject: 'Về việc phê duyệt kế hoạch nâng cấp hạ tầng số nội bộ',
      recipients: 'Ban Giám đốc',
      body: [
        'Căn cứ nhu cầu ứng dụng công nghệ thông tin phục vụ công tác điều hành năm 2026;',
        'Phòng Hành chính - Tổng hợp kính trình Ban Giám đốc xem xét, phê duyệt kế hoạch nâng cấp hạ tầng mạng và số hóa lưu trữ văn bản nội bộ với các nội dung chính như sau:',
        '1. Mục tiêu: Rút ngắn thời gian xử lý văn bản, chuẩn hóa thể thức theo Nghị định số 30/2020/NĐ-CP và nâng cao an toàn thông tin.',
        '2. Kinh phí dự kiến: Đính kèm bảng dự toán chi tiết.',
        'Kính trình Ban Giám đốc xem xét, quyết định./.',
      ].join('\n'),
      ccList: 'Như trên;\nLưu: VT, HCTH.',
      signerAuthority: '',
      signerTitle: 'TRƯỞNG PHÒNG',
      signerName: 'Lê Văn C',
    };
  }

  return {
    docType: 'cong-van',
    parentOrg: 'UBND QUẬN / HUYỆN',
    issuingOrg: 'PHÒNG NỘI VỤ',
    docNumber: '86/PNV-VT',
    place: 'TP. Hồ Chí Minh',
    date: dateStr,
    subject: 'V/v chuẩn hóa thể thức và kỹ thuật trình bày văn bản hành chính',
    recipients: 'Các phòng, ban chuyên môn\nCác đơn vị sự nghiệp trực thuộc',
    body: [
      'Thực hiện Nghị định số 30/2020/NĐ-CP ngày 05 tháng 3 năm 2020 của Chính phủ về công tác văn thư, Phòng Nội vụ đề nghị các đơn vị rà soát, áp dụng thống nhất thể thức và kỹ thuật trình bày văn bản hành chính.',
      'Một số nội dung trọng tâm cần lưu ý gồm: sử dụng khổ giấy A4, phông chữ Times New Roman (Unicode), căn lề đúng biên độ quy định, trình bày chính xác Quốc hiệu, Tiêu ngữ, ngày tháng ban hành và đánh số trang ở giữa lề trên từ trang thứ hai trở đi.',
      'Đề nghị các đơn vị nghiêm túc triển khai thực hiện. Trong quá trình thực hiện nếu có vướng mắc, vui lòng liên hệ Phòng Nội vụ để được phối hợp hướng dẫn./.',
    ].join('\n'),
    ccList: 'Như trên;\nLãnh đạo UBND (để b/c);\nLưu: VT, PNV.',
    signerAuthority: '',
    signerTitle: 'TRƯỞNG PHÒNG',
    signerName: 'Nguyễn Văn A',
  };
}

/**
 * Format ISO date (YYYY-MM-DD) strictly per Nghị định 30/2020/NĐ-CP:
 * - Ngày < 10 thêm số 0 phía trước (01–09)
 * - Tháng 1 và 2 thêm số 0 phía trước (01, 02)
 * - Tháng 3–12 KHÔNG thêm số 0 (3, 4, ..., 12)
 */
export function formatNd30Date(place: string, isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  const placeClean = place.trim();
  if (!match) {
    return placeClean ? `${placeClean}, ngày ... tháng ... năm ...` : 'Ngày ... tháng ... năm ...';
  }
  const year = match[1];
  const monthNum = Number(match[2]);
  const dayNum = Number(match[3]);
  const dayStr = dayNum < 10 ? `0${dayNum}` : String(dayNum);
  const monthStr = monthNum === 1 || monthNum === 2 ? `0${monthNum}` : String(monthNum);
  return placeClean
    ? `${placeClean}, ngày ${dayStr} tháng ${monthStr} năm ${year}`
    : `Ngày ${dayStr} tháng ${monthStr} năm ${year}`;
}

export interface Nd30ReferenceRow {
  component: string;
  spec: string;
  note: string;
}

export const ND30_REFERENCE_TABLE: Nd30ReferenceRow[] = [
  { component: 'Khổ giấy', spec: 'A4 (210 × 297 mm)', note: 'Trình bày theo chiều dọc (bảng rộng có thể xoay ngang)' },
  { component: 'Lề trên / dưới', spec: '20 – 25 mm', note: 'Mặc định công cụ: 20 mm' },
  { component: 'Lề trái', spec: '30 – 35 mm', note: 'Rộng hơn để đóng gáy/lưu trữ (mặc định 30 mm)' },
  { component: 'Lề phải', spec: '15 – 20 mm', note: 'Mặc định công cụ: 15 mm' },
  { component: 'Phông chữ', spec: 'Times New Roman', note: 'Bộ mã Unicode TCVN 6909:2001, màu đen' },
  { component: 'Quốc hiệu', spec: '12–13 pt · IN HOA · Đậm', note: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM' },
  { component: 'Tiêu ngữ', spec: '13–14 pt · Đứng · Đậm', note: 'Độc lập - Tự do - Hạnh phúc (kẻ ngang liền dưới)' },
  { component: 'Cơ quan chủ quản', spec: '12–13 pt · IN HOA · Đứng', note: 'Không in đậm' },
  { component: 'Cơ quan ban hành', spec: '12–13 pt · IN HOA · Đậm', note: 'Kẻ ngang nét liền dài 1/3–1/2 phía dưới' },
  { component: 'Số, ký hiệu', spec: '13 pt · Đứng', note: 'Từ “Số” in thường, phần ký hiệu in hoa' },
  { component: 'Địa danh, ngày tháng', spec: '13–14 pt · Nghiêng', note: 'Ngày <10 & tháng 1, 2 thêm số 0; tháng 3–9 không thêm' },
  { component: 'Tên loại văn bản', spec: '13–14 pt · IN HOA · Đậm', note: 'Canh giữa (QUYẾT ĐỊNH, THÔNG BÁO, TỜ TRÌNH...)' },
  { component: 'Trích yếu nội dung', spec: '13–14 pt · Đậm (Công văn: 12–13 pt đứng)', note: 'Công văn đặt dưới Số/ký hiệu, bắt đầu bằng V/v' },
  { component: 'Kính gửi', spec: '13–14 pt · Đứng', note: 'Nhiều nơi nhận thì xuống dòng, đầu dòng gạch (-)' },
  { component: 'Nội dung chính', spec: '13–14 pt · Đứng · Căn đều', note: 'Lùi đầu dòng 1–1,27 cm; cách đoạn ≥6 pt; dòng 1–1,5 lines' },
  { component: 'Từ “Nơi nhận”', spec: '12 pt · Nghiêng · Đậm', note: 'Danh sách nơi nhận bên dưới cỡ 11 pt đứng' },
  { component: 'Chức vụ & Họ tên người ký', spec: '13–14 pt · Đậm', note: 'Chức vụ IN HOA đậm; họ tên in thường đậm' },
  { component: 'Số trang văn bản', spec: '13–14 pt · Đứng · Giữa lề trên', note: 'Đánh từ số 1 bằng chữ số Ả Rập, ẩn số trang thứ nhất' },
];

export function mmToTwip(mm: number): number {
  return Math.round((mm * 1440) / 25.4);
}

export function cmToTwip(cm: number): number {
  return mmToTwip(cm * 10);
}

export function twipToMm(twip: number): number {
  return Math.round((twip * 25.4) / 1440);
}
