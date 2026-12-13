import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/admin/Providers";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});



export const metadata: Metadata = {
  title: "Tài khoản ChatGPT Plus & Premium giá rẻ 2025 | LECHSHOP",
  description: "Mua ChatGPT Plus, YouTube Premium, Netflix chính hãng giá tốt. Giao tài khoản 1–5 phút, hỗ trợ 24/7, bảo hành uy tín.",
  keywords: "mua tài khoản ChatGPT Plus, YouTube Premium giá rẻ, Netflix Premium 4K, Canva Pro bản quyền, CapCut Pro, nâng cấp tài khoản AI, giao tài khoản nhanh, LechShop",
  icons: {
    icon: '/logo-ls.png',
    shortcut: '/logo-ls.png',
    apple: '/logo-ls.png',
  },
  openGraph: {
    title: "Tài khoản ChatGPT Plus & Premium giá rẻ 2025 | LECHSHOP",
    description: "Mua ChatGPT Plus, YouTube Premium, Netflix chính hãng giá tốt. Giao tài khoản 1–5 phút, hỗ trợ 24/7, bảo hành uy tín.",
    type: "website",
    locale: "vi_VN",
    siteName: "LechShop",
  },
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`dark scroll-smooth ${inter.variable} ${plusJakarta.variable}`}>
      <body
        className="font-sans antialiased bg-[#070709] text-white selection:bg-white selection:text-[#070709]"
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
