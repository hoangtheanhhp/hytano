import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MEALIE_URL, SITE_URL, getFoodArticles } from "@/lib/pocketbase";

export const metadata: Metadata = {
  title: "Nhật ký Ẩm thực & Bếp nhà",
  description:
    "Bài viết trải nghiệm quán ngon Hải Phòng, mâm cơm tối 30 phút của gia đình Anh & Yến và liên kết trực tiếp sang sổ công thức Mealie tự host.",
  alternates: {
    canonical: "/am-thuc",
  },
};

export default async function FoodBlogPage() {
  const articles = await getFoodArticles();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Ẩm thực & Bếp nhà",
        item: `${SITE_URL}/am-thuc`,
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-matcha">
        No. 04 · Culinary Journal &amp; Self-Hosted Recipes
      </p>
      <h1 className="font-serif text-4xl font-medium text-sumi-900 mt-2">
        Ẩm thực &amp; Bếp nhà Anh Yến
      </h1>
      <p className="text-sumi-700 mt-3 max-w-reading leading-relaxed">
        Các bài review quán ăn và câu chuyện bữa cơm lưu trực tiếp tại chuyên mục này để tối ưu
        SEO. Phần định lượng nguyên liệu và công thức nấu chi tiết được quản lý riêng bằng
        Mealie tại subdomain tự host.
      </p>

      <div className="mt-8 p-6 bg-matcha-soft/60 border border-matcha/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-matcha">
            Self-host Subdomain · Mealie
          </span>
          <h2 className="font-serif text-2xl text-sumi-900 mt-1">
            Sổ tay công thức nấu ăn gia đình
          </h2>
          <p className="text-sm text-sumi-700 mt-1">
            Tra cứu nhanh danh sách nguyên liệu, thực đơn tuần và chế độ nấu ăn không tắt màn hình.
          </p>
        </div>
        <a
          href={MEALIE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2.5 bg-matcha text-washi-50 hover:opacity-90 transition-opacity font-mono text-xs rounded-[3px] inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center"
        >
          Mở sổ công thức Mealie <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="mt-10 space-y-6">
        {articles.map((post) => (
          <article
            key={post.id}
            className="p-6 bg-washi-50 border border-washi-300 hover:border-washi-400 transition-colors"
          >
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-sumi-500">
              <span className="text-matcha">{post.tag}</span>
              <span>·</span>
              <time dateTime={post.date}>{post.date}</time>
              <span>·</span>
              <span>{post.readingTimeMinutes} phút đọc</span>
            </div>

            <h2 className="font-serif text-2xl text-sumi-900 mt-2 leading-snug">
              <Link
                href={`/am-thuc/${post.slug}`}
                className="hover:text-shuiro transition-colors"
              >
                {post.title}
              </Link>
            </h2>

            <p className="text-sm text-sumi-700 mt-2 leading-relaxed max-w-reading">
              {post.excerpt}
            </p>

            <div className="mt-5 pt-3 border-t border-washi-200 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
              <Link
                href={`/am-thuc/${post.slug}`}
                className="text-sumi-900 hover:text-shuiro transition-colors"
              >
                Đọc bài chi tiết →
              </Link>
              {post.mealieRecipeUrl && (
                <a
                  href={post.mealieRecipeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-matcha hover:underline"
                >
                  Định lượng &amp; công thức trên Mealie
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
