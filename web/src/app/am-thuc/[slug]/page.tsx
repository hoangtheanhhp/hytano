import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import {
  SITE_URL,
  getFoodArticleBySlug,
  getFoodArticles,
} from "@/lib/pocketbase";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const articles = await getFoodArticles();
  return articles.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getFoodArticleBySlug(slug);

  if (!article) {
    return {
      title: "Không tìm thấy bài viết",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: `/am-thuc/${article.slug}`,
    },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      url: `${SITE_URL}/am-thuc/${article.slug}`,
      publishedTime: article.date,
      authors: [article.author],
      ...(article.coverUrl ? { images: [{ url: article.coverUrl }] } : {}),
    },
  };
}

export default async function FoodArticleDetailPage({
  params,
}: ArticlePageProps) {
  const { slug } = await params;
  const [article, allArticles] = await Promise.all([
    getFoodArticleBySlug(slug),
    getFoodArticles(),
  ]);

  if (!article) {
    notFound();
  }

  const related = allArticles.filter((item) => item.slug !== article.slug);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date,
    author: {
      "@type": "Person",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: "HYTANO — Gia đình Anh & Yến",
      url: SITE_URL,
    },
    mainEntityOfPage: `${SITE_URL}/am-thuc/${article.slug}`,
    ...(article.coverUrl ? { image: [article.coverUrl] } : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Ẩm thực",
        item: `${SITE_URL}/am-thuc`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: `${SITE_URL}/am-thuc/${article.slug}`,
      },
    ],
  };

  return (
    <article className="max-w-reading">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([articleJsonLd, breadcrumbJsonLd]),
        }}
      />

      {/* Breadcrumb & back navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 font-mono text-xs text-sumi-500"
      >
        <Link
          href="/am-thuc"
          className="inline-flex items-center gap-1.5 text-sumi-700 hover:text-shuiro transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Chuyên mục Ẩm thực</span>
        </Link>
        <span>/</span>
        <span className="text-matcha">{article.tag}</span>
      </nav>

      {/* Header tap chi */}
      <header className="mt-6 pb-8 border-b border-washi-300">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-sumi-500">
          <time dateTime={article.date}>{article.date}</time>
          <span>·</span>
          <span>Ghi chép bởi {article.author}</span>
          <span>·</span>
          <span>{article.readingTimeMinutes} phút đọc</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-sumi-900 leading-[1.2] tracking-tight mt-3">
          {article.title}
        </h1>

        <p className="text-base sm:text-lg text-sumi-700 mt-4 leading-relaxed">
          {article.excerpt}
        </p>
      </header>

      {/* Anh bia (LCP high priority, 16:9 chong CLS) */}
      {article.coverUrl && (
        <figure className="mt-8">
          <div className="aspect-[16/9] w-full overflow-hidden bg-washi-200 border border-washi-300">
            <img
              src={article.coverUrl}
              alt={article.title}
              width={1200}
              height={675}
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
        </figure>
      )}

      {/* Noi dung chinh */}
      <div className="mt-8 space-y-5 text-base text-sumi-700 leading-[1.8]">
        {article.htmlContent ? (
          <div
            className="prose prose-washi max-w-none"
            dangerouslySetInnerHTML={{ __html: article.htmlContent }}
          />
        ) : (
          article.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))
        )}
      </div>

      {/* Cau noi sang Mealie Recipe App (Subdomain tu host) */}
      {article.mealieRecipeUrl && (
        <aside className="mt-10 p-6 bg-matcha-soft/60 border border-matcha/30">
          <p className="font-mono text-xs uppercase tracking-wider text-matcha">
            Sổ công thức tự host · Mealie
          </p>
          <h2 className="font-serif text-2xl text-sumi-900 mt-1">
            Xem định lượng nguyên liệu &amp; chế độ đứng bếp
          </h2>
          <p className="text-sm text-sumi-700 mt-1.5 leading-relaxed">
            Chi tiết từng gram gia vị, thời gian nấu và checklist đi chợ cho bài
            viết này được lưu riêng trên hệ thống Mealie của nhà mình.
          </p>
          <a
            href={article.mealieRecipeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 px-4 py-2.5 bg-matcha text-washi-50 hover:opacity-90 transition-opacity font-mono text-xs rounded-[3px] inline-flex items-center gap-1.5"
          >
            Mở thẻ công thức trên Mealie
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </aside>
      )}

      {/* Bai viet lien quan */}
      {related.length > 0 && (
        <section className="mt-12 pt-8 editorial-rule">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-sumi-500">
            Đọc thêm từ Bếp nhà
          </p>
          <div className="mt-4 divide-y divide-washi-300 border-y border-washi-300">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/am-thuc/${item.slug}`}
                className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 hover:text-shuiro transition-colors"
              >
                <span className="font-serif text-lg text-sumi-900">
                  {item.title}
                </span>
                <time className="font-mono text-xs text-sumi-500 shrink-0">
                  {item.date}
                </time>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
