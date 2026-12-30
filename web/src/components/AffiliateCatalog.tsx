"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Check, Link2, Search, X } from "lucide-react";
import {
  AFFILIATE_CATEGORY_LABELS,
  type AffiliateCategory,
  type AffiliateProduct,
} from "@/lib/pocketbase";

interface AffiliateCatalogProps {
  products: AffiliateProduct[];
  readQueryParam?: boolean;
}

const FILTER_OPTIONS: { value: AffiliateCategory | "all"; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "yen-gia-dung", label: AFFILIATE_CATEGORY_LABELS["yen-gia-dung"] },
  { value: "anh-diy-tech", label: AFFILIATE_CATEGORY_LABELS["anh-diy-tech"] },
  {
    value: "phim-nhat-sach",
    label: AFFILIATE_CATEGORY_LABELS["phim-nhat-sach"],
  },
];

function parseCategory(raw: string | null): AffiliateCategory | "all" {
  if (raw && raw in AFFILIATE_CATEGORY_LABELS) {
    return raw as AffiliateCategory;
  }
  return "all";
}

function QueryCategorySync({
  onSelect,
}: {
  onSelect: (category: AffiliateCategory | "all") => void;
}) {
  const searchParams = useSearchParams();
  const nhom = searchParams.get("nhom");

  useEffect(() => {
    if (nhom) {
      onSelect(parseCategory(nhom));
    }
  }, [nhom, onSelect]);

  return null;
}

export function AffiliateCatalog({
  products,
  readQueryParam = true,
}: AffiliateCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    AffiliateCategory | "all"
  >("all");
  const [query, setQuery] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const item of products) {
      map[item.category] = (map[item.category] || 0) + 1;
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = `${item.name} ${item.shortReview} ${item.badge || ""} ${item.shortSlug || ""}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [products, selectedCategory, query]);

  async function handleCopyShortLink(slug: string) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const shortUrl = `${origin}/go/${slug}`;
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedSlug(slug);
      setTimeout(() => {
        setCopiedSlug((prev) => (prev === slug ? null : prev));
      }, 2000);
    } catch {
      // Bo qua neu trinh duyet khong cap quyen clipboard
    }
  }

  return (
    <div className="mt-8">
      {readQueryParam && <QueryCategorySync onSelect={setSelectedCategory} />}

      {/* Thanh loc danh muc + o tim kiem toi gian chuan Washi Editorial */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-washi-300">
        <div
          role="tablist"
          aria-label="Lọc theo danh mục sản phẩm"
          className="flex flex-wrap gap-2"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = selectedCategory === opt.value;
            const count = counts[opt.value] || 0;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(opt.value)}
                className={`min-h-[40px] px-3.5 py-2 text-xs font-mono tracking-wide rounded-[3px] border transition-colors inline-flex items-center gap-2 ${
                  active
                    ? "bg-sumi-900 text-washi-50 border-sumi-900"
                    : "bg-washi-50 text-sumi-700 border-washi-300 hover:border-sumi-900 hover:text-sumi-900"
                }`}
              >
                <span>{opt.label}</span>
                <span className={active ? "text-washi-300" : "text-sumi-500"}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-sumi-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tên món đồ, mã máy..."
            aria-label="Tìm kiếm sản phẩm"
            className="w-full min-h-[40px] pl-9 pr-8 py-2 text-sm bg-washi-50 text-sumi-900 placeholder:text-sumi-400 border border-washi-300 rounded-[3px] focus:outline-none focus:border-sumi-900 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sumi-500 hover:text-sumi-900"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Ghi chu minh bach Affiliate */}
      <p className="mt-5 pl-3.5 border-l-2 border-shuiro text-xs text-sumi-500 leading-relaxed max-w-reading">
        Minh bạch: Các đường dẫn bên dưới là link Shopee Affiliate chính chủ của
        gia đình Anh &amp; Yến. Giá bán giữ nguyên như khi bạn tự tìm, còn hoa hồng
        nhỏ giúp tụi mình duy trì hạ tầng tự host và làm thêm bài test đồ thực tế.
      </p>

      {/* Luoi san pham */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 p-8 bg-washi-50 border border-washi-300 text-center">
          <p className="font-serif text-xl text-sumi-900">
            Chưa thấy món đồ khớp với từ khóa này
          </p>
          <p className="text-sm text-sumi-500 mt-1.5">
            Thử bỏ bộ lọc hoặc tìm bằng tên ngắn hơn (ví dụ: Karofi, kệ gia vị, Mini PC).
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setQuery("");
            }}
            className="mt-4 px-4 py-2 text-xs font-mono bg-sumi-900 text-washi-50 hover:bg-shuiro rounded-[3px] transition-colors"
          >
            Hiển thị toàn bộ danh sách
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredProducts.map((item) => (
            <article
              key={item.id}
              className="bg-washi-50 border border-washi-300 p-5 flex flex-col justify-between hover:border-washi-400 hover:shadow-lift transition-all"
            >
              <div>
                {item.thumbnailUrl && (
                  <div className="mb-4 aspect-[4/3] w-full overflow-hidden bg-washi-200 border border-washi-200">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.name}
                      width={640}
                      height={480}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 font-mono text-xs text-sumi-500">
                  <span>
                    {AFFILIATE_CATEGORY_LABELS[item.category] || item.category}
                  </span>
                  <span className="text-sumi-900 font-medium">
                    {item.priceLabel}
                  </span>
                </div>

                {item.badge && (
                  <span className="inline-block mt-2.5 px-2 py-0.5 font-mono text-[11px] bg-washi-200 text-sumi-700 rounded-[2px]">
                    {item.badge}
                  </span>
                )}

                <h2 className="font-serif text-xl text-sumi-900 mt-2.5 leading-snug">
                  {item.name}
                </h2>
                <p className="text-sm text-sumi-700 mt-2 leading-relaxed">
                  {item.shortReview}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-washi-200 flex items-center justify-between gap-2">
                <a
                  href={item.shopeeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-umami-event="click-shopee-aff"
                  data-umami-event-product={item.name}
                  className="min-h-[40px] flex-1 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-shuiro hover:text-shuiro-hover"
                >
                  <span>Link Shopee chính hãng</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>

                {item.shortSlug && (
                  <button
                    type="button"
                    onClick={() => handleCopyShortLink(item.shortSlug!)}
                    title={`Sao chép link rút gọn /go/${item.shortSlug}`}
                    aria-label={`Sao chép link rút gọn /go/${item.shortSlug}`}
                    className="min-h-[36px] px-2 py-1 border border-washi-300 hover:border-sumi-900 text-sumi-500 hover:text-sumi-900 rounded-[2px] inline-flex items-center gap-1 font-mono text-[11px] transition-colors"
                  >
                    {copiedSlug === item.shortSlug ? (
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
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
