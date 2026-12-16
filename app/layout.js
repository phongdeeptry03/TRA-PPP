import "./globals.css";
import { Be_Vietnam_Pro } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";

const font = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font",
  display: "swap",
});

export const metadata = {
  title: "Tra cứu thưởng KPI",
  description: "Nhập mã nhân viên để xem điểm và thưởng KPI của bạn.",
  robots: { index: false, follow: false },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2340D8",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={font.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
