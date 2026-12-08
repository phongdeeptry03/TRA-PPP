# Tra cứu thưởng KPI cho CTV

Web mobile-first: CTV nhập mã S để xem điểm và thưởng. Dữ liệu đọc từ Google Sheet (private) qua service account, API chỉ trả đúng 1 dòng.

## Cài đặt
1. Google Cloud Console: bật **Google Sheets API**, tạo **Service Account**, tạo key JSON.
2. Share sheet "KPI Tháng" cho email service account (quyền Viewer).
3. `cp .env.example .env.local` rồi điền `SHEET_ID`, `SHEET_TAB`, `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`.
4. Chạy thử: `npm install && npm run dev` rồi mở http://localhost:3000

## Deploy Vercel
Đẩy code lên GitHub, import repo vào Vercel, thêm các biến môi trường như `.env.example`, bấm Deploy.

## Tuỳ chỉnh
- Thứ tự cột: sửa object `COL` trong `app/api/lookup/route.js` (A=0, B=1, ...).
- Thêm mã xác nhận (khuyến nghị, vì mã S dễ đoán): thêm cột chứa 4 số cuối SĐT vào sheet, đặt `PIN_COLUMN` và `NEXT_PUBLIC_REQUIRE_PIN=true`.
- Dữ liệu được cache 5 phút (`CACHE_MS`).
- Nếu một mã S có nhiều dòng (nhiều tháng), web hiển thị tháng mới nhất.
