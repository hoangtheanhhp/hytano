import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { HankoBadge } from "@/components/HankoBadge";
import { getShortLinkBySlug, getShortLinks } from "@/lib/pocketbase";

export const dynamicParams = false;

interface GoRedirectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const links = await getShortLinks();
  return links.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: GoRedirectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const link = await getShortLinkBySlug(slug);
  return {
    title: link ? `Đang chuyển hướng · ${link.label}` : "Chuyển hướng",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function GoRedirectPage({ params }: GoRedirectPageProps) {
  const { slug } = await params;
  const link = await getShortLinkBySlug(slug);

  if (!link) {
    notFound();
  }

  const safeTargetJson = JSON.stringify(link.targetUrl);

  return (
    <section className="py-12 max-w-reading">
      <meta httpEquiv="refresh" content={`0;url=${link.targetUrl}`} />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.location.replace(${safeTargetJson});`,
        }}
      />

      <div className="p-7 bg-washi-50 border border-washi-300">
        <div className="flex items-center gap-2.5">
          <HankoBadge label="GO" />
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-sumi-500">
            /go/{link.slug}
          </span>
        </div>

        <h1 className="font-serif text-3xl font-medium text-sumi-900 mt-4 leading-snug">
          {link.label}
        </h1>
        <p className="text-sm text-sumi-700 mt-2.5 leading-relaxed">
          Đang chuyển hướng bạn tới đường dẫn chính thức từ hệ sinh thái HYTANO.
          Nếu trình duyệt không tự chuyển sau 1 giây, bấm nút bên dưới.
        </p>

        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <a
            href={link.targetUrl}
            rel="noopener noreferrer"
            data-umami-event="click-short-link"
            data-umami-event-slug={link.slug}
            className="px-4 py-2.5 bg-sumi-900 text-washi-50 hover:bg-shuiro transition-colors rounded-[3px] inline-flex items-center gap-1.5 font-mono text-xs"
          >
            <span>Mở đường dẫn ngay</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <Link
            href="/do-dung"
            className="px-4 py-2.5 border border-washi-400 text-sumi-900 hover:border-sumi-900 transition-colors rounded-[3px] font-mono text-xs"
          >
            Xem kho đồ HYTANO
          </Link>
        </div>
      </div>
    </section>
  );
}
