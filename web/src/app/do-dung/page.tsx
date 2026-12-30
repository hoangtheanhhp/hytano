import type { Metadata } from "next";
import { Suspense } from "react";
import { AffiliateCatalog } from "@/components/AffiliateCatalog";
import { SITE_URL, getAffiliateProducts } from "@/lib/pocketbase";

export const metadata: Metadata = {
  title: "Đồ dùng & Shopee Affiliate",
  description:
    "Danh sách đồ gia dụng Yến đang dùng, thiết bị DIY/Tech Anh đã tự lắp và sách phim Nhật kèm link Shopee Affiliate minh bạch.",
  alternates: {
    canonical: "/do-dung",
  },
};

export default async function AffiliatePage() {
  const products = await getAffiliateProducts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Đồ dùng nhà Anh & Yến đã kiểm chứng",
    url: `${SITE_URL}/do-dung`,
    numberOfItems: products.length,
    itemListElement: products.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      url: item.shopeeUrl,
    })),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-shuiro">
        No. 01 · Shopee Affiliate Catalog
      </p>
      <h1 className="font-serif text-4xl font-medium text-sumi-900 mt-2">
        Đồ dùng nhà Anh &amp; Yến đang dùng
      </h1>
      <p className="text-sumi-700 mt-3 max-w-reading leading-relaxed">
        Dữ liệu trang này tự động đồng bộ từ PocketBase Admin tự host. Chỉ liệt
        kê những món đồ gia đình thực sự mua, tự lắp đặt hoặc dùng mỗi ngày —
        đáng tiền thì khen, phí tiền thì chê thẳng.
      </p>

      <Suspense
        fallback={<AffiliateCatalog products={products} readQueryParam={false} />}
      >
        <AffiliateCatalog products={products} readQueryParam />
      </Suspense>
    </div>
  );
}
