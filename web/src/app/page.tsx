import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EditorialSection } from "@/components/EditorialSection";
import {
  MEALIE_URL,
  getAffiliateProducts,
  getFoodArticles,
  getLabGuides,
  getSocialChannels,
  getSoftwareReferrals,
} from "@/lib/pocketbase";

export default async function HomePage() {
  const [products, channels, softwares, articles, labGuides] =
    await Promise.all([
      getAffiliateProducts(),
      getSocialChannels(),
      getSoftwareReferrals(),
      getFoodArticles(),
      getLabGuides(),
    ]);

  return (
    <div className="space-y-4">
      <section className="pb-12 pt-2">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-sumi-500">
          Issue 01 · HYTANO · Hai Phong, VN
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium text-sumi-900 leading-[1.15] tracking-tight mt-4 max-w-3xl">
          Góc lưu trữ đời sống, đồ nghề tự độ và căn bếp nhỏ của gia đình{" "}
          <span className="italic text-shuiro">Anh &amp; Yến</span>.
        </h1>
        <p className="text-base sm:text-lg text-sumi-700 leading-relaxed mt-5 max-w-reading">
          Thay vì để link mua đồ, tài liệu DIY, kênh mạng xã hội và bài viết tản
          mác khắp nơi, chúng mình gom toàn bộ hệ sinh thái HYTANO về một tờ tạp
          chí điện tử gọn gàng — vận hành trên hạ tầng tự host tại nhà.
        </p>

        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          <Link
            href="/do-dung"
            className="px-4 py-2 bg-sumi-900 text-washi-50 hover:bg-shuiro transition-colors rounded-[3px]"
          >
            Xem danh sách Shopee Aff
          </Link>
          <Link
            href="/lab"
            className="px-4 py-2 border border-washi-400 text-sumi-900 hover:border-sumi-900 transition-colors rounded-[3px]"
          >
            Sổ tay HYTANO Lab
          </Link>
          <a
            href={MEALIE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 border border-matcha/40 bg-matcha-soft/60 text-matcha hover:bg-matcha-soft transition-colors rounded-[3px] inline-flex items-center gap-1"
          >
            Sổ công thức Bếp Nhà (Self-host)
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      <EditorialSection
        index="01"
        title="Đồ dùng đã kiểm chứng"
        subtitle="Những món gia dụng Yến đang dùng trong bếp và thiết bị DIY/Tech Anh đã tự lắp — kèm link Shopee Affiliate minh bạch."
        href="/do-dung"
        linkLabel="Mở kho Shopee Aff"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {products.slice(0, 6).map((item) => (
            <article
              key={item.id}
              className="bg-washi-50 border border-washi-300 p-5 flex flex-col justify-between hover:border-washi-400 hover:shadow-lift transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-sumi-500">
                  <span>{item.badge || "Đã trải nghiệm"}</span>
                  <span className="text-sumi-900 font-medium">
                    {item.priceLabel}
                  </span>
                </div>
                <h3 className="font-serif text-xl text-sumi-900 mt-3 leading-snug">
                  {item.name}
                </h3>
                <p className="text-sm text-sumi-700 mt-2 leading-relaxed">
                  {item.shortReview}
                </p>
              </div>
              <a
                href={item.shopeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-umami-event="click-shopee-aff"
                data-umami-event-product={item.name}
                className="mt-5 pt-3 border-t border-washi-200 inline-flex items-center justify-between text-xs font-mono uppercase tracking-wider text-shuiro hover:text-shuiro-hover"
              >
                <span>Mua trên Shopee</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </article>
          ))}
        </div>
      </EditorialSection>

      <EditorialSection
        index="02"
        title="Hệ sinh thái kênh & Fanpage"
        subtitle="Danh sách chính thức các kênh TikTok, YouTube, Fanpage, Group và Instagram do gia đình quản lý."
        href="/kenh"
        linkLabel="Xem toàn bộ danh bạ"
      >
        <div className="divide-y divide-washi-300 border-y border-washi-300 bg-washi-50/50">
          {channels.map((ch) => (
            <a
              key={ch.id}
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              className="py-4 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-washi-200/50 transition-colors group"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                <span className="font-mono text-xs uppercase tracking-wider text-ai w-32 shrink-0">
                  {ch.platform}
                </span>
                <div>
                  <span className="font-serif text-lg text-sumi-900 group-hover:text-shuiro transition-colors">
                    {ch.brand}
                  </span>
                  <span className="font-mono text-xs text-sumi-500 ml-2">
                    {ch.handle}
                  </span>
                  <p className="text-sm text-sumi-500 mt-0.5">
                    {ch.description}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-sumi-400 group-hover:text-shuiro shrink-0" />
            </a>
          ))}
        </div>
      </EditorialSection>

      <EditorialSection
        index="03"
        title="Phần mềm & Công cụ Refer"
        subtitle="Những dịch vụ Cloud, Self-host và phần mềm dựng nội dung chúng mình dùng thật mỗi ngày."
        href="/phan-mem"
        linkLabel="Xem danh sách công cụ"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {softwares.slice(0, 6).map((sw) => (
            <div
              key={sw.id}
              className="p-5 bg-washi-50 border border-washi-300 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 bg-ai-soft text-ai">
                  {sw.category}
                </span>
                <h3 className="font-serif text-xl text-sumi-900 mt-3">
                  {sw.name}
                </h3>
                <p className="text-xs font-mono text-shuiro mt-1">{sw.perk}</p>
                <p className="text-sm text-sumi-700 mt-2.5 leading-relaxed">
                  {sw.whyWeUseIt}
                </p>
              </div>
              <a
                href={sw.referralUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-umami-event="click-software-ref"
                data-umami-event-tool={sw.name}
                className="mt-4 inline-flex items-center gap-1 text-xs font-mono text-sumi-900 hover:text-shuiro"
              >
                Mở link giới thiệu <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </EditorialSection>

      <EditorialSection
        index="04"
        title="Nhật ký Ẩm thực & Bếp nhà"
        subtitle="Bài viết trải nghiệm quán ngon, mâm cơm gia đình đăng trực tiếp tại đây — liên kết thẳng sang kho công thức tự host."
        href="/am-thuc"
        linkLabel="Đọc chuyên mục Ẩm thực"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((post) => (
            <article
              key={post.id}
              className="p-6 bg-washi-50 border border-washi-300 flex flex-col justify-between hover:border-washi-400 transition-colors"
            >
              <div>
                <div className="flex items-center gap-3 font-mono text-xs text-sumi-500">
                  <span className="text-matcha">{post.tag}</span>
                  <span>·</span>
                  <time dateTime={post.date}>{post.date}</time>
                </div>
                <h3 className="font-serif text-2xl text-sumi-900 mt-2 leading-snug">
                  <Link
                    href={`/am-thuc/${post.slug}`}
                    className="hover:text-shuiro transition-colors"
                  >
                    {post.title}
                  </Link>
                </h3>
                <p className="text-sm text-sumi-700 mt-2.5 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-washi-200 flex items-center justify-between text-xs font-mono">
                <Link
                  href={`/am-thuc/${post.slug}`}
                  className="text-sumi-900 hover:text-shuiro"
                >
                  Đọc bài viết →
                </Link>
                {post.mealieRecipeUrl && (
                  <a
                    href={post.mealieRecipeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-matcha hover:underline inline-flex items-center gap-1"
                  >
                    Công thức trên Mealie <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </EditorialSection>

      <EditorialSection
        index="05"
        title="HYTANO Lab — Sổ tay DIY & Self-Host"
        subtitle="Hướng dẫn lắp đặt thiết bị trong nhà từng bước và ghi chép kỹ thuật homelab của Thế Anh IT."
        href="/lab"
        linkLabel="Vào HYTANO Lab"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {labGuides.slice(0, 4).map((guide) => (
            <article
              key={guide.id}
              className="p-6 bg-washi-50 border border-washi-300 flex flex-col justify-between hover:border-washi-400 transition-colors"
            >
              <div>
                <div className="flex items-center gap-3 font-mono text-xs text-sumi-500">
                  <span className="text-ai">{guide.category}</span>
                  <span>·</span>
                  <span>{guide.difficulty}</span>
                </div>
                <h3 className="font-serif text-2xl text-sumi-900 mt-2 leading-snug">
                  <Link
                    href={`/lab/${guide.slug}`}
                    className="hover:text-shuiro transition-colors"
                  >
                    {guide.title}
                  </Link>
                </h3>
                <p className="text-sm text-sumi-700 mt-2.5 leading-relaxed">
                  {guide.summary}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-washi-200 flex items-center justify-between text-xs font-mono">
                <Link
                  href={`/lab/${guide.slug}`}
                  className="text-sumi-900 hover:text-shuiro"
                >
                  Xem hướng dẫn A–Z →
                </Link>
                {guide.estimatedSavings && (
                  <span className="text-shuiro">{guide.estimatedSavings}</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </EditorialSection>
    </div>
  );
}
