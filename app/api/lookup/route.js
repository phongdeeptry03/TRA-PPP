import { google } from "googleapis";

export const runtime = "nodejs";

// Vị trí cột trong sheet (A=0, B=1, ...). Sửa tại đây nếu sheet đổi thứ tự cột.
const COL = {
  month: 0, id: 1, name: 2, job: 3, vendor: 4, tier: 5, warehouse: 6, type: 7,
  milestoneValue: 8, milestone: 9, score: 10, hours: 11, bonus: 12, updated: 13,
};
const PIN_COL = process.env.PIN_COLUMN ? Number(process.env.PIN_COLUMN) : null;

const CACHE_MS = 5 * 60 * 1000;
let cache = { at: 0, rows: [] };

const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 12;
}

async function loadRows() {
  if (Date.now() - cache.at < CACHE_MS && cache.rows.length) return cache.rows;
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_CLIENT_EMAIL,
    key: (process.env.GOOGLE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
  const sheets = google.sheets({ version: "v4", auth });
  const tab = process.env.SHEET_TAB || "KPI Tháng";
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.SHEET_ID,
    range: `'${tab}'!A2:P`,
    valueRenderOption: "FORMATTED_VALUE",
  });
  cache = { at: Date.now(), rows: res.data.values || [] };
  return cache.rows;
}

const err = (msg, status) => Response.json({ error: msg }, { status });

export async function POST(req) {
  const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (limited(ip)) return err("Bạn tra cứu quá nhiều lần. Thử lại sau 1 phút.", 429);

  let body;
  try { body = await req.json(); } catch { return err("Yêu cầu không hợp lệ.", 400); }

  const id = String(body.staffId || "").trim().toUpperCase();
  const pin = String(body.pin || "").trim();
  if (!/^S\d{4,8}$/.test(id)) return err("Mã nhân viên không đúng định dạng. Mã bắt đầu bằng chữ S, ví dụ S012345.", 400);

  let rows;
  try { rows = await loadRows(); } catch (e) {
    console.error(e);
    return err("Hệ thống đang bận. Vui lòng thử lại sau ít phút.", 502);
  }

  const matches = rows
    .filter((r) => (r[COL.id] || "").trim().toUpperCase() === id)
    .filter((r) => PIN_COL === null || (r[PIN_COL] || "").trim() === pin)
    .sort((a, b) => String(b[COL.month]).localeCompare(String(a[COL.month])));

  if (!matches.length) {
    return err(
      PIN_COL === null
        ? "Không tìm thấy mã này. Kiểm tra lại mã S hoặc bạn chưa đủ điều kiện được tính KPI"
        : "Mã nhân viên hoặc mã xác nhận chưa đúng.",
      404
    );
  }

  const r = matches[0]; // kỳ mới nhất
  const v = (k) => (r[COL[k]] ?? "").toString().trim();
  return Response.json({
    month: v("month"), staffId: v("id"), name: v("name"), job: v("job"), tier: v("tier"),
    warehouse: v("warehouse"), type: v("type"), milestoneValue: v("milestoneValue"),
    milestone: v("milestone"), score: v("score"), hours: v("hours"), bonus: v("bonus"),
    updated: v("updated"),
  });
}
