import type { Metadata } from "next";
import Script from "next/script";
import { Newsreader, Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SITE_URL } from "@/lib/pocketbase";

const newsreader = Newsreader({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const IS_NOINDEX = process.env.NEXT_PUBLIC_NOINDEX === "true";

export const metadata: Metadata = {
  title: {
    default: "HYTANO — Hệ sinh thái gia đình Anh & Yến",
    template: "%s · HYTANO",
  },
  description:
    "Góc lưu trữ đồ dùng Shopee đã kiểm chứng, hệ thống kênh nội dung, phần mềm self-host và nhật ký ẩm thực của gia đình Anh & Yến.",
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "HYTANO",
    title: "HYTANO — Hệ sinh thái gia đình Anh & Yến",
    description:
      "Đồ dùng Shopee đã kiểm chứng, danh bạ kênh nội dung, phần mềm self-host và nhật ký bếp nhà Anh & Yến.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "HYTANO — Hệ sinh thái gia đình Anh & Yến",
    description:
      "Đồ dùng Shopee đã kiểm chứng, danh bạ kênh nội dung, phần mềm self-host và nhật ký bếp nhà Anh & Yến.",
  },
  ...(IS_NOINDEX ? { robots: { index: false, follow: false } } : {}),
};

const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SRC || "";

const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "HYTANO — Gia đình Anh & Yến",
      url: SITE_URL,
      description:
        "Hệ sinh thái thương hiệu gia đình Hoàng Thế Anh & Hoàng Thị Yến: DIY, đồ gia dụng thực tế, phim Nhật và ẩm thực bếp nhà.",
    },
    {
      "@type": "WebSite",
      name: "HYTANO",
      url: SITE_URL,
      inLanguage: "vi-VN",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${newsreader.variable} ${beVietnamPro.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col washi-grain">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
        <Navbar />
        <main className="flex-1 w-full max-w-editorial mx-auto px-5 sm:px-8 py-10 sm:py-14">
          {children}
        </main>
        <Footer />
        {UMAMI_WEBSITE_ID && UMAMI_SRC && (
          <Script
            defer
            src={UMAMI_SRC}
            data-website-id={UMAMI_WEBSITE_ID}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
