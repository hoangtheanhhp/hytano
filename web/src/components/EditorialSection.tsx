import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface EditorialSectionProps {
  index: string;
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  children: React.ReactNode;
}

export function EditorialSection({
  index,
  title,
  subtitle,
  href,
  linkLabel = "Xem tất cả",
  children,
}: EditorialSectionProps) {
  return (
    <section className="pt-10 pb-12 editorial-rule">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
        <div>
          <span className="font-mono text-xs tracking-[0.16em] text-shuiro uppercase">
            No. {index}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-sumi-900 mt-1">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-sumi-500 mt-1.5 max-w-xl">{subtitle}</p>
          )}
        </div>

        {href && (
          <Link
            href={href}
            className="inline-flex items-center gap-1 text-sm text-sumi-900 hover:text-shuiro border-b border-washi-400 hover:border-shuiro pb-0.5 self-start sm:self-auto transition-colors"
          >
            {linkLabel}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {children}
    </section>
  );
}
