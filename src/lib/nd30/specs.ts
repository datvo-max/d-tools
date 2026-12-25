export type Nd30DocSystem = 'hanh-chinh' | 'dang';

export type Nd30DocType =
  | 'cong-van'
  | 'quyet-dinh'
  | 'thong-bao'
  | 'to-trinh'
  | 'nghi-quyet'
  | 'ke-hoach';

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
  docSystem: Nd30DocSystem;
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
  signerAuthority: string; // e.g., KT. GIÁM ĐỐC / T/M BAN THƯỜNG VỤ
  signerTitle: string; // e.g., PHÓ GIÁM ĐỐC / BÍ THƯ
  signerName: string;
}

export const DOC_SYSTEM_INFO: Record<
  Nd30DocSystem,
  { label: string; shortLabel: string; legalBasis: string; docTypes: Nd30DocType[] }
> = {
  'hanh-chinh': {
    label: 'Văn bản hành chính',
    shortLabel: 'Hành chính (NĐ30)',
    legalBasis: 'Nghị định 30/2020/NĐ-CP',
    docTypes: ['cong-van', 'quyet-dinh', 'thong-bao', 'to-trinh'],
  },
  dang: {
    label: 'Văn bản của Đảng',
    shortLabel: 'Văn bản Đảng',
    legalBasis: 'Quy định 399-QĐ/TW & Hướng dẫn 05-HD/VPTW',
    docTypes: ['cong-van', 'nghi-quyet', 'quyet-dinh', 'thong-bao', 'ke-hoach'],
  },
};

export const DOC_TYPE_LABELS: Record<Nd30DocType, { label: string; heading: string; prefix: string }> = {
  'cong-van': { label: 'Công văn', heading: '', prefix: 'V/v' },
  'quyet-dinh': { label: 'Quyết định', heading: 'QUYẾT ĐỊNH', prefix: 'Về việc' },
  'thong-bao': { label: 'Thông báo', heading: 'THÔNG BÁO', prefix: 'Về việc' },
  'to-trinh': { label: 'Tờ trình', heading: 'TỜ TRÌNH', prefix: 'Về việc' },
  'nghi-quyet': { label: 'Nghị quyết', heading: 'NGHỊ QUYẾT', prefix: 'Về' },
  'ke-hoach': { label: 'Kế hoạch', heading: 'KẾ HOẠCH', prefix: 'Về' },
};

function todayIso(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function createSampleDraft(
  docType: Nd30DocType = 'cong-van',
  docSystem: Nd30DocSystem = 'hanh-chinh'
): Nd30DocumentDraft {
  const dateStr = todayIso();

  if (docSystem === 'dang') {
    if (docType === 'nghi-quyet') {
      return {
        docSystem: 'dang',
        docType: 'nghi-quyet',
        parentOrg: 'ĐẢNG ỦY PHƯỜNG / XÃ',
        issuingOrg: 'CHI BỘ KHU PHỐ 1',
        docNumber: '15-NQ/CB',
        place: 'TP. Hồ Chí Minh',
        date: dateStr,
        subject: 'về tăng cường công tác xây dựng Đảng và chuyển đổi số năm 2026',
        recipients: '',
        body: [
          'Ngày ... tháng ... năm 2026, Chi bộ Khu phố 1 đã họp định kỳ để đánh giá kết quả thực hiện nhiệm vụ công tác năm qua và đề ra phương hướng, nhiệm vụ trọng tâm trong thời gian tới.',
          'Trên cơ sở thảo luận dân chủ, Chi bộ thống nhất:',
          'QUYẾT NGHỊ:',
          '1. Đánh giá tình hình thực hiện nhiệm vụ: Toàn thể đảng viên phát huy tinh thần trách nhiệm, hoàn thành tốt các chỉ tiêu được giao.',
          '2. Nhiệm vụ trọng tâm thời gian tới: Đẩy mạnh ứng dụng công nghệ thông tin, chuẩn hóa hồ sơ văn bản của Đảng theo Quy định số 399-QĐ/TW và Hướng dẫn số 05-HD/VPTW.',
          '3. Giao Chi ủy chịu trách nhiệm tổ chức triển khai, theo dõi và báo cáo kết quả thực hiện Nghị quyết này./.',
        ].join('\n'),
        ccList: 'Đảng ủy cấp trên (để b/c);\nToàn thể đảng viên Chi bộ;\nLưu Chi bộ.',
        signerAuthority: 'T/M CHI BỘ',
        signerTitle: 'BÍ THƯ',
        signerName: 'Nguyễn Văn A',
      };
    }

    if (docType === 'quyet-dinh') {
      return {
        docSystem: 'dang',
        docType: 'quyet-dinh',
        parentOrg: 'TỈNH ỦY / THÀNH ỦY',
        issuingOrg: 'ĐẢNG ỦY PHƯỜNG',
        docNumber: '42-QĐ/ĐU',
        place: 'TP. Hồ Chí Minh',
        date: dateStr,
        subject: 'về việc thành lập Tổ giúp việc chuyển đổi số',
        recipients: '',
        body: [
          '- Căn cứ Điều lệ Đảng Cộng sản Việt Nam;',
          '- Căn cứ Quy định số 399-QĐ/TW ngày 09 tháng 01 năm 2026 của Ban Bí thư và Hướng dẫn số 05-HD/VPTW ngày 27 tháng 5 năm 2026 của Văn phòng Trung ương Đảng;',
          '- Xét đề nghị của Văn phòng Đảng ủy.',
          'BAN THƯỜNG VỤ ĐẢNG ỦY QUYẾT ĐỊNH:',
          'Điều 1. Thành lập Tổ giúp việc chuyển đổi số gồm các đồng chí có tên trong danh sách kèm theo.',
          'Điều 2. Tổ giúp việc có nhiệm vụ tham mưu, triển khai các giải pháp số hóa công tác văn thư, lưu trữ tài liệu của Đảng ủy.',
          'Điều 3. Văn phòng Đảng ủy, các chi bộ trực thuộc và các đồng chí có tên tại Điều 1 căn cứ Quyết định thi hành./.',
        ].join('\n'),
        ccList: 'Như Điều 3;\nCác ban xây dựng Đảng;\nLưu Văn phòng Đảng ủy.',
        signerAuthority: 'T/M BAN THƯỜNG VỤ',
        signerTitle: 'BÍ THƯ',
        signerName: 'Nguyễn Văn A',
      };
    }

    if (docType === 'thong-bao') {
      return {
        docSystem: 'dang',
        docType: 'thong-bao',
        parentOrg: 'ĐẢNG ỦY CẤP TRÊN',
        issuingOrg: 'VĂN PHÒNG ĐẢNG ỦY',
        docNumber: '18-TB/VPĐU',
        place: 'TP. Hồ Chí Minh',
        date: dateStr,
        subject: 'về lịch sinh hoạt định kỳ và báo cáo công tác quý',
        recipients: '',
        body: [
          'Thực hiện chương trình công tác năm 2026 của Ban Thường vụ Đảng ủy, Văn phòng Đảng ủy thông báo lịch sinh hoạt định kỳ và thời hạn gửi báo cáo như sau:',
          '1. Thời gian sinh hoạt: Theo lịch đã thống nhất trong quy chế làm việc.',
          '2. Các chi bộ trực thuộc hoàn thiện báo cáo kết quả công tác quý, gửi về Văn phòng Đảng ủy đúng thời hạn quy định để tổng hợp.',
          'Đề nghị các chi bộ nghiêm túc triển khai thực hiện./.',
        ].join('\n'),
        ccList: 'Thường trực Đảng ủy;\nCác chi bộ trực thuộc;\nLưu Văn phòng Đảng ủy.',
        signerAuthority: 'K/T CHÁNH VĂN PHÒNG',
        signerTitle: 'PHÓ CHÁNH VĂN PHÒNG',
        signerName: 'Trần Thị B',
      };
    }

    if (docType === 'ke-hoach') {
      return {
        docSystem: 'dang',
        docType: 'ke-hoach',
        parentOrg: 'ĐẢNG ỦY CẤP TRÊN',
        issuingOrg: 'ĐẢNG ỦY CƠ QUAN',
        docNumber: '26-KH/ĐU',
        place: 'TP. Hồ Chí Minh',
        date: dateStr,
        subject: 'triển khai công tác tuyên truyền và chuyển đổi số năm 2026',
        recipients: '',
        body: [
          'Thực hiện Nghị quyết và chỉ đạo của cấp ủy cấp trên về nâng cao chất lượng công tác xây dựng Đảng, Đảng ủy Cơ quan ban hành Kế hoạch triển khai với các nội dung cụ thể như sau:',
          'I. MỤC ĐÍCH, YÊU CẦU',
          'Nâng cao nhận thức, trách nhiệm của cấp ủy và đảng viên; chuẩn hóa quy trình soạn thảo, ban hành và lưu trữ văn bản của Đảng trên môi trường số.',
          'II. NỘI DUNG VÀ TIẾN ĐỘ THỰC HIỆN',
          '1. Tổ chức quán triệt Quy định số 399-QĐ/TW và Hướng dẫn số 05-HD/VPTW đến toàn thể chi bộ.',
          '2. Rà soát, chuẩn hóa biểu mẫu văn bản điện tử và phân công đầu mối theo dõi thực hiện.',
          'III. TỔ CHỨC THỰC HIỆN',
          'Văn phòng Đảng ủy chủ trì đôn đốc, tổng hợp kết quả báo cáo Ban Thường vụ theo định kỳ./.',
        ].join('\n'),
        ccList: 'Thường trực Đảng ủy;\nCác chi bộ trực thuộc;\nLưu Văn phòng Đảng ủy.',
        signerAuthority: 'T/M ĐẢNG ỦY',
        signerTitle: 'PHÓ BÍ THƯ',
        signerName: 'Lê Văn C',
      };
    }

    // Đảng · Công văn
    return {
      docSystem: 'dang',
      docType: 'cong-van',
      parentOrg: 'TỈNH ỦY / THÀNH ỦY',
      issuingOrg: 'VĂN PHÒNG',
      docNumber: '337-CV/VPTU',
      place: 'TP. Hồ Chí Minh',
      date: dateStr,
      subject: 'về việc chuẩn hóa thể thức và kỹ thuật trình bày văn bản của Đảng',
      recipients: 'Các ban đảng trực thuộc\nCác chi bộ, đảng bộ cơ sở',
      body: [
        'Thực hiện Quy định số 399-QĐ/TW ngày 09 tháng 01 năm 2026 của Ban Bí thư và Hướng dẫn số 05-HD/VPTW ngày 27 tháng 5 năm 2026 của Văn phòng Trung ương Đảng về thể thức và kỹ thuật trình bày văn bản của Đảng;',
        'Văn phòng đề nghị các cơ quan, đơn vị rà soát, áp dụng thống nhất thể thức đối với cả văn bản giấy và văn bản điện tử (tiêu đề "ĐẢNG CỘNG SẢN VIỆT NAM", dấu sao, đường kẻ ngang, số và ký hiệu dùng dấu gạch nối, cách ghi ngày tháng và phần Nơi nhận).',
        'Trong quá trình thực hiện nếu có vướng mắc, đề nghị phản hồi về Văn phòng để được hướng dẫn kịp thời./.',
      ].join('\n'),
      ccList: 'Như trên;\nThường trực cấp ủy (để b/c);\nLưu Văn phòng.',
      signerAuthority: 'K/T CHÁNH VĂN PHÒNG',
      signerTitle: 'PHÓ CHÁNH VĂN PHÒNG',
      signerName: 'Nguyễn Văn A',
    };
  }

  // Hành chính · 30/2020/NĐ-CP
  if (docType === 'quyet-dinh') {
    return {
      docSystem: 'hanh-chinh',
      docType: 'quyet-dinh',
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
      docSystem: 'hanh-chinh',
      docType: 'thong-bao',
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
      docSystem: 'hanh-chinh',
      docType: 'to-trinh',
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
    docSystem: 'hanh-chinh',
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
 * Format ISO date (YYYY-MM-DD) strictly per Nghị định 30/2020/NĐ-CP & 05-HD/VPTW:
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
  { component: 'Quốc hiệu (Hành chính)', spec: '12–13 pt · IN HOA · Đậm', note: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM' },
  { component: 'Tiêu ngữ (Hành chính)', spec: '13–14 pt · Đứng · Đậm', note: 'Đường kẻ liền dài BẰNG 100% độ dài dòng chữ' },
  { component: 'Tiêu đề (Đảng)', spec: '15 pt · IN HOA · Đậm', note: 'ĐẢNG CỘNG SẢN VIỆT NAM — đường kẻ liền dài BẰNG dòng chữ' },
  { component: 'Cơ quan ban hành', spec: '12–13 pt (Đảng: 14 pt) · IN HOA · Đậm', note: 'Hành chính: gạch 1/3–1/2 dòng chữ; Đảng: dấu sao (*)' },
  { component: 'Số, ký hiệu', spec: '13 pt (Đảng: 14 pt) · Đứng', note: 'Hành chính: Số: 86/PNV-VT · Đảng: Số 337-CV/VPTU' },
  { component: 'Địa danh, ngày tháng', spec: '13–14 pt · Nghiêng', note: 'Ngày <10 & tháng 1, 2 thêm số 0; tháng 3–9 không thêm' },
  { component: 'Tên loại văn bản', spec: '13–14 pt (Đảng: 15–16 pt) · IN HOA · Đậm', note: 'Canh giữa (QUYẾT ĐỊNH, NGHỊ QUYẾT, THÔNG BÁO...)' },
  { component: 'Trích yếu nội dung', spec: '13–14 pt · Đậm (gạch 1/3–1/2 dưới)', note: 'Công văn HC: 12–13 pt đứng; Công văn Đảng: 12 pt nghiêng' },
  { component: 'Nội dung chính', spec: '13–14 pt · Đứng · Căn đều', note: 'Lùi đầu dòng 1–1,27 cm; cách đoạn ≥6 pt; dòng 1–1,5 lines' },
  { component: 'Từ “Nơi nhận”', spec: 'HC: 12 pt nghiêng đậm · Đảng: 14 pt gạch chân', note: 'Danh sách nhận: HC 11 pt đứng · Đảng 12 pt đứng' },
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
