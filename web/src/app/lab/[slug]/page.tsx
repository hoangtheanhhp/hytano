import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowUpRight, Wrench } from "lucide-react";
import { CodeSnippet } from "@/components/CodeSnippet";
import {
  SITE_URL,
  getLabGuideBySlug,
  getLabGuides,
} from "@/lib/pocketbase";

interface LabDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const guides = await getLabGuides();
  return guides.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: LabDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getLabGuideBySlug(slug);

  if (!guide) {
    return {
      title: "Không tìm thấy hướng dẫn",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: guide.title,
    description: guide.summary,
    alternates: {
      canonical: `/lab/${guide.slug}`,
    },
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.summary,
      url: `${SITE_URL}/lab/${guide.slug}`,
      publishedTime: guide.date,
    },
  };
}

export default async function LabDetailPage({ params }: LabDetailPageProps) {
  const { slug } = await params;
  const [guide, allGuides] = await Promise.all([
    getLabGuideBySlug(slug),
    getLabGuides(),
  ]);

  if (!guide) {
    notFound();
  }

  const otherGuides = allGuides.filter((item) => item.slug !== guide.slug);

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: guide.title,
    description: guide.summary,
    step: guide.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title,
      text: step.detail,
    })),
  };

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
      {
        "@type": "ListItem",
        position: 3,
        name: guide.title,
        item: `${SITE_URL}/lab/${guide.slug}`,
      },
    ],
  };

  return (
    <article className="max-w-reading">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([howToJsonLd, breadcrumbJsonLd]),
        }}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 font-mono text-xs text-sumi-500"
      >
        <Link
          href="/lab"
          className="inline-flex items-center gap-1.5 text-sumi-700 hover:text-shuiro transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>HYTANO Lab</span>
        </Link>
        <span>/</span>
        <span className="text-ai">{guide.category}</span>
      </nav>

      <header className="mt-6 pb-8 border-b border-washi-300">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-sumi-500">
          <span className="px-2 py-0.5 bg-ai-soft text-ai">
            {guide.category}
          </span>
          <span>·</span>
          <span>{guide.difficulty}</span>
          <span>·</span>
          <time dateTime={guide.date}>{guide.date}</time>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-sumi-900 leading-[1.2] tracking-tight mt-3">
          {guide.title}
        </h1>

        {guide.estimatedSavings && (
          <p className="mt-3 font-mono text-xs text-shuiro">
            {guide.estimatedSavings}
          </p>
        )}

        <p className="text-base sm:text-lg text-sumi-700 mt-4 leading-relaxed">
          {guide.summary}
        </p>
      </header>

      {/* Dung cu can chuan bi */}
      {guide.toolsNeeded.length > 0 && (
        <section className="mt-8 p-5 bg-washi-50 border border-washi-300">
          <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ai flex items-center gap-2">
            <Wrench className="w-3.5 h-3.5" />
            <span>Dụng cụ &amp; điều kiện chuẩn bị</span>
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-sumi-700 list-disc pl-5">
            {guide.toolsNeeded.map((tool, i) => (
              <li key={i}>{tool}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Cac buoc thuc hien */}
      <ol className="mt-10 space-y-8">
        {guide.steps.map((step, index) => (
          <li
            key={index}
            className="pb-8 border-b border-washi-300 last:border-b-0"
          >
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-shuiro">
              Step 0{index + 1}
            </span>
            <h2 className="font-serif text-2xl font-medium text-sumi-900 mt-1">
              {step.title}
            </h2>
            <p className="text-base text-sumi-700 mt-2.5 leading-[1.8]">
              {step.detail}
            </p>

            {step.warning && (
              <div className="mt-4 p-4 bg-shuiro-soft/60 border-l-2 border-shuiro text-sm text-sumi-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-shuiro shrink-0 mt-0.5" />
                <p className="leading-relaxed">{step.warning}</p>
              </div>
            )}

            {step.code && (
              <CodeSnippet
                title={step.codeTitle}
                language={step.codeLang}
                code={step.code}
              />
            )}
          </li>
        ))}
      </ol>

      {/* Link san pham / go/[slug] */}
      {guide.relatedShortSlug && (
        <aside className="mt-6 p-6 bg-washi-50 border border-washi-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-shuiro">
              Thiết bị sử dụng trong hướng dẫn
            </p>
            <p className="font-serif text-xl text-sumi-900 mt-1">
              {guide.relatedProductLabel || "Xem đúng mã sản phẩm trên Shopee"}
            </p>
            <p className="font-mono text-xs text-sumi-500 mt-1">
              Link rút gọn: /go/{guide.relatedShortSlug}
            </p>
          </div>
          <Link
            href={`/go/${guide.relatedShortSlug}`}
            className="px-4 py-2.5 bg-sumi-900 text-washi-50 hover:bg-shuiro transition-colors font-mono text-xs rounded-[3px] inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center"
          >
            Mở link sản phẩm <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </aside>
      )}

      {otherGuides.length > 0 && (
        <section className="mt-12 pt-8 editorial-rule">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-sumi-500">
            Hướng dẫn khác trong HYTANO Lab
          </p>
          <div className="mt-4 divide-y divide-washi-300 border-y border-washi-300">
            {otherGuides.map((item) => (
              <Link
                key={item.id}
                href={`/lab/${item.slug}`}
                className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 hover:text-shuiro transition-colors"
              >
                <span className="font-serif text-lg text-sumi-900">
                  {item.title}
                </span>
                <span className="font-mono text-xs text-ai shrink-0">
                  {item.category}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
