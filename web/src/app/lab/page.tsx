import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Wrench } from "lucide-react";
import { SITE_URL, getLabGuides } from "@/lib/pocketbase";

export const metadata: Metadata = {
  title: "HYTANO Lab — Hướng dẫn DIY & Self-Host",
  description:
    "Kho tài liệu thực chiến của Thế Anh IT: tự lắp thiết bị gia đình tiết kiệm công thợ, dựng Mini PC Proxmox, Docker self-host và giải mã đồ nội địa Trung.",
  alternates: {
    canonical: "/lab",
  },
};

export default async function LabPage() {
  const guides = await getLabGuides();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "HYTANO Lab",
        item: `${SITE_URL}/lab`,
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-ai">
        No. 05 · HYTANO Lab · DIY &amp; Self-Host Docs
      </p>
      <h1 className="font-serif text-4xl font-medium text-sumi-900 mt-2">
        Sổ tay kỹ thuật HYTANO Lab
      </h1>
      <p className="text-sumi-700 mt-3 max-w-reading leading-relaxed">
        Tổng hợp các bước tự lắp đặt thiết bị trong nhà, cấu hình Docker /
        Proxmox / Cloudflare Tunnel và lưu ý an toàn mà Thế Anh trực tiếp thực
        hiện — viết gọn để bạn mở điện thoại làm theo từng bước.
      </p>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {guides.map((guide) => (
          <article
            key={guide.id}
            className="p-6 bg-washi-50 border border-washi-300 flex flex-col justify-between hover:border-washi-400 hover:shadow-lift transition-all"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 bg-ai-soft text-ai">
                  {guide.category}
                </span>
                <span className="text-sumi-500">{guide.difficulty}</span>
              </div>

              <h2 className="font-serif text-2xl text-sumi-900 mt-3 leading-snug">
                <Link
                  href={`/lab/${guide.slug}`}
                  className="hover:text-shuiro transition-colors"
                >
                  {guide.title}
                </Link>
              </h2>

              {guide.estimatedSavings && (
                <p className="font-mono text-xs text-shuiro mt-2">
                  {guide.estimatedSavings}
                </p>
              )}

              <p className="text-sm text-sumi-700 mt-3 leading-relaxed">
                {guide.summary}
              </p>

              <div className="mt-4 flex items-center gap-2 font-mono text-xs text-sumi-500">
                <Wrench className="w-3.5 h-3.5 text-ai" />
                <span>{guide.steps.length} bước thực hành chi tiết</span>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-washi-200 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
              <Link
                href={`/lab/${guide.slug}`}
                className="text-sumi-900 hover:text-shuiro transition-colors"
              >
                Mở hướng dẫn A–Z →
              </Link>
              {guide.relatedShortSlug && (
                <Link
                  href={`/go/${guide.relatedShortSlug}`}
                  className="inline-flex items-center gap-1 text-shuiro hover:text-shuiro-hover"
                >
                  Đồ dùng trong bài <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
