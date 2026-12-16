"use client";
import { useEffect, useState } from "react";

const REQUIRE_PIN = process.env.NEXT_PUBLIC_REQUIRE_PIN === "true";

function monthLabel(m) {
  const x = /^(\d{4})-(\d{2})/.exec(m || "");
  return x ? `Tháng ${x[2]}/${x[1]}` : m;
}

function Barcode({ value }) {
  const bars = [];
  let x = 4;
  Array.from(value).forEach((ch, i) => {
    const c = ch.charCodeAt(0);
    [c & 3, (c >> 2) & 3, (c >> 4) & 3].forEach((b, j) => {
      const w = b + 1;
      bars.push(<rect key={`${i}-${j}`} x={x} y="0" width={w} height="44" />);
      x += w + 2;
    });
  });
  return (
    <svg className="barcode" viewBox={`0 0 ${x + 2} 44`} preserveAspectRatio="none" aria-hidden="true">
      {bars}
    </svg>
  );
}

export default function Home() {
  const [id, setId] = useState("");
  const [pin, setPin] = useState("");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("kpi:last-id");
      if (saved) setId(saved);
    } catch {}
  }, []);

  async function search(e) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setErr("");
    setData(null);
    try {
      const r = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId: id, pin }),
      });
      const j = await r.json();
      if (r.ok) {
        setData(j);
        try { localStorage.setItem("kpi:last-id", j.staffId); } catch {}
      } else {
        setErr(j.error || "Có lỗi xảy ra. Vui lòng thử lại.");
      }
    } catch {
      setErr("Không kết nối được. Kiểm tra mạng rồi thử lại.");
    }
    setLoading(false);
  }

  return (
    <>
      <section className="hero">
        <form className="wrap" onSubmit={search}>
          <div className="brand">
            <img className="brand-logo" src="/logo.png" alt="" width="44" height="44" />
            <span className="brand-name">Việc Có (Flex)</span>
          </div>
          <h1>Tra cứu thưởng KPI</h1>
          <p className="lead">Nhập mã nhân viên (mã S) để xem điểm và thưởng của bạn.</p>
          <label htmlFor="sid">Mã nhân viên</label>
          <input
            id="sid"
            className="field"
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="S012345"
            inputMode="text"
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={12}
          />
          {REQUIRE_PIN && (
            <div className="pin">
              <label htmlFor="pin">Mã xác nhận</label>
              <input
                id="pin"
                className="field"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="4 số cuối SĐT"
                inputMode="numeric"
                autoComplete="off"
                maxLength={12}
              />
            </div>
          )}
          <button className="btn" type="submit" disabled={loading || !id.trim()}>
            {loading ? "Đang tra cứu…" : "Tra cứu"}
          </button>
        </form>
      </section>

      <main className="main" aria-live="polite">
        {err && <div className="error" role="alert">{err}</div>}

        {data && (
          <article className="label">
            <div className="label-top">
              <span>{monthLabel(data.month)}</span>
              {data.tier && <span className="chip">{data.tier}</span>}
            </div>
            <h2 className="who">{data.name}</h2>
            <p className="where">{data.staffId}{data.warehouse ? `, kho ${data.warehouse}` : ""}</p>

            <div className="total">
              <span>Tổng thưởng tạm tính</span>
              <strong>{data.bonus ? `${data.bonus} đ` : "Chưa có"}</strong>
            </div>

            <div className="perf" />

            <dl className="stats">
              <div><dt>Điểm trung bình</dt><dd>{data.score || "-"}</dd></div>
              <div><dt>Số giờ</dt><dd>{data.hours || "-"}</dd></div>
              <div className="wide">
                <dt>Mốc thưởng</dt>
                <dd>
                  {data.milestone && <span className="badge">{data.milestone}</span>}
                  {data.milestoneValue ? `${data.milestoneValue} đ` : ""}
                </dd>
              </div>
              <div><dt>Công việc chính</dt><dd>{data.job || "-"}</dd></div>
              <div><dt>Loại nhân viên</dt><dd>{data.type || "-"}</dd></div>
            </dl>

            <Barcode value={data.staffId} />
            <p className="updated">Cập nhật {data.updated}</p>
          </article>
        )}

        <p className="note">
          Điểm và thưởng được làm mới hằng ngày. Thưởng là số tạm tính, có thể thay đổi khi chốt kỳ.
        </p>
      </main>
    </>
  );
}
