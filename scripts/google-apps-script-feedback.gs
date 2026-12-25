/**
 * Google Apps Script gắn vào Google Sheet: "D-Tools - Góp ý xây dựng"
 * ID Sheet: 1BOotv2w2Uqni4IEatb-zis2zkotqCufFUdJWZk43jps
 *
 * Cách cài đặt (làm 1 lần duy nhất):
 * 1. Mở Google Sheet -> Tiện ích mở rộng (Extensions) -> Apps Script.
 * 2. Xóa code mặc định, dán toàn bộ file này vào và nhấn Lưu (Ctrl+S).
 * 3. Nhấn Triển khai (Deploy) -> Tùy chọn triển khai mới (New deployment).
 * 4. Loại: Ứng dụng web (Web app)
 *    - Thực thi dưới tư cách (Execute as): Tôi (Me - williamdat10@gmail.com)
 *    - Người có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 5. Cấp quyền truy cập -> Sao chép URL Web App (https://script.google.com/macros/s/.../exec).
 * 6. Dán URL đó vào biến môi trường FEEDBACK_WEBHOOK_URL trên Vercel (Settings -> Environment Variables), rồi Redeploy.
 *
 * (Tùy chọn bảo mật): Đặt FEEDBACK_WEBHOOK_SECRET trong Project Settings -> Script Properties
 * trùng với biến FEEDBACK_WEBHOOK_SECRET trên Vercel.
 */

function sanitizeCell_(value, forceText) {
  var str = String(value == null ? '' : value).trim();
  if (!str) return '';
  if (forceText || /^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents || '{}');

    // Kiểm tra secret tùy chọn nếu có cấu hình trong Script Properties
    var expectedSecret = PropertiesService.getScriptProperties().getProperty('FEEDBACK_WEBHOOK_SECRET');
    if (expectedSecret && payload.secret !== expectedSecret) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: 'Unauthorized' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var content = String(payload.content || '').trim();
    if (content.length <= 15) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: 'Nội dung góp ý phải nhiều hơn 15 ký tự.' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var timestamp = Utilities.formatDate(
      new Date(),
      'Asia/Ho_Chi_Minh',
      'dd/MM/yyyy HH:mm:ss'
    );

    sheet.appendRow([
      timestamp,
      sanitizeCell_(payload.name, false),
      sanitizeCell_(payload.phone, true),
      sanitizeCell_(content, false),
      sanitizeCell_(payload.source, false),
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: 'D-Tools Feedback Webhook' })
  ).setMimeType(ContentService.MimeType.JSON);
}
