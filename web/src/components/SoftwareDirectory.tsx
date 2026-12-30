"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Link2 } from "lucide-react";
import type { SoftwareReferral } from "@/lib/pocketbase";

interface SoftwareDirectoryProps {
  softwares: SoftwareReferral[];
}

const CATEGORIES: ("all" | SoftwareReferral["category"])[] = [
  "all",
  "Self-Host",
  "Cloud / VPS",
  "AI & Content",
  "Tài chính / Tiện ích",
];

export function SoftwareDirectory({ softwares }: SoftwareDirectoryProps) {
  const [selected, setSelected] = useState<
    "all" | SoftwareReferral["category"]
  >("all");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const visibleCategories = useMemo(
    () =>
      CATEGORIES.filter(
        (cat) => cat === "all" || softwares.some((sw) => sw.category === cat)
      ),
    [softwares]
  );

  const filtered = useMemo(
    () =>
      selected === "all"
        ? softwares
        : softwares.filter((sw) => sw.category === selected),
    [softwares, selected]
  );

  async function handleCopy(slug: string) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    try {
      await navigator.clipboard.writeText(`${origin}/go/${slug}`);
      setCopiedSlug(slug);
      setTimeout(() => {
        setCopiedSlug((prev) => (prev === slug ? null : prev));
      }, 2000);
    } catch {
      // Bo qua neu trinh duyet chan clipboard
    }
  }

  return (
    <div className="mt-8">
      <div
        role="tablist"
        aria-label="Lọc nhóm phần mềm"
        className="flex flex-wrap gap-2 pb-6 border-b border-washi-300"
      >
        {visibleCategories.map((cat) => {
          const active = selected === cat;
          const count =
            cat === "all"
              ? softwares.length
              : softwares.filter((sw) => sw.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(cat)}
              className={`min-h-[40px] px-3.5 py-2 text-xs font-mono tracking-wide rounded-[3px] border transition-colors inline-flex items-center gap-2 ${
                active
                  ? "bg-sumi-900 text-washi-50 border-sumi-900"
                  : "bg-washi-50 text-sumi-700 border-washi-300 hover:border-sumi-900 hover:text-sumi-900"
              }`}
            >
              <span>{cat === "all" ? "Tất cả" : cat}</span>
              <span className={active ? "text-washi-300" : "text-sumi-500"}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((sw) => (
          <div
            key={sw.id}
            className="p-6 bg-washi-50 border border-washi-300 flex flex-col justify-between hover:border-washi-400 transition-colors"
          >
            <div>
              <span className="font-mono text-xs px-2 py-0.5 bg-ai-soft text-ai">
                {sw.category}
              </span>
              <h2 className="font-serif text-2xl text-sumi-900 mt-3">
                {sw.name}
              </h2>
              <p className="font-mono text-xs text-shuiro mt-1">{sw.perk}</p>
              <p className="text-sm text-sumi-700 mt-3 leading-relaxed">
                {sw.whyWeUseIt}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-washi-200 flex items-center justify-between gap-2">
              <a
                href={sw.referralUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-umami-event="click-software-ref"
                data-umami-event-tool={sw.name}
                className="min-h-[40px] flex-1 inline-flex items-center gap-1.5 font-mono text-xs text-sumi-900 hover:text-shuiro"
              >
                <span>Đăng ký nhận ưu đãi</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              {sw.shortSlug && (
                <button
                  type="button"
                  onClick={() => handleCopy(sw.shortSlug!)}
                  title={`Sao chép link rút gọn /go/${sw.shortSlug}`}
                  aria-label={`Sao chép link rút gọn /go/${sw.shortSlug}`}
                  className="min-h-[36px] px-2 py-1 border border-washi-300 hover:border-sumi-900 text-sumi-500 hover:text-sumi-900 rounded-[2px] inline-flex items-center gap-1 font-mono text-[11px] transition-colors"
                >
                  {copiedSlug === sw.shortSlug ? (
                    <>
                      <Check className="w-3 h-3 text-matcha" />
                      <span className="text-matcha">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3 h-3" />
                      <span>/go</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
