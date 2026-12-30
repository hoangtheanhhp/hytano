import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HankoBadge } from "@/components/HankoBadge";
import { MEALIE_URL } from "@/lib/pocketbase";

export const metadata: Metadata = {
  title: "Giới thiệu & Media Kit",
  description:
    "Câu chuyện gia đình Hoàng Thế Anh & Hoàng Thị Yến (HYTANO), kiến trúc 4 nhánh thương hiệu, cam kết minh bạch Affiliate/AI và thông tin hợp tác.",
  alternates: {
    canonical: "/gioi-thieu",
  },
};

const BRAND_PILLARS = [
  {
    code: "01",
    name: "HYTANO • Thế Anh IT",
    handle: "@hytanolab",
    accent: "text-ai",
    focus:
      "DIY thiết bị gia đình tiết kiệm công thợ, Mini PC, Proxmox, Home Assistant, Docker self-host và kiểm chứng đồ công nghệ nội địa Trung.",
  },
  {
    code: "02",
    name: "Yến Mua Đồ",
    handle: "@yenmuado",
    accent: "text-shuiro",
    focus:
      "Góc review gia dụng bếp núc & sắp xếp nhà cửa theo nguyên tắc thẳng thắn: đáng tiền thì khen, phí tiền thì chê thẳng.",
  },
  {
    code: "03",
    name: "Sau 9 Giờ Nhật & Trong Hẻm Dorama",
    handle: "@sau9gionhat",
    accent: "text-sumi-900",
    focus:
      "Chuyện phim J-Drama đêm khuya, văn hóa đời sống Nhật Bản, luyện nói Shadowing và cộng đồng fan phim chất lượng.",
  },
  {
    code: "04",
    name: "HYTANO Lab & Bếp Nhà",
    handle: "/lab · bep.hytano.com",
    accent: "text-matcha",
    focus:
      "Kho tài liệu hướng dẫn tự lắp đặt, cấu hình homelab mở và sổ tay công thức nấu ăn gia đình chạy tự host tại nhà.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-reading">
      <div className="flex items-center gap-3">
        <HankoBadge label="HY" />
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-sumi-500">
          About &amp; Media Kit · Hai Phong, VN
        </p>
      </div>

      <h1 className="font-serif text-4xl font-medium text-sumi-900 mt-4 leading-[1.18] tracking-tight">
        Chuyện nhà <span className="italic text-shuiro">Anh &amp; Yến</span> và
        cách chúng mình xây dựng HYTANO.
      </h1>

      <div className="mt-6 space-y-4 text-base text-sumi-700 leading-[1.8]">
        <p>
          <strong>HYTANO</strong> được ghép từ tên hai vợ chồng{" "}
          <strong>Hoàng Thị Yến</strong> và <strong>Hoàng Thế Anh</strong> cùng
          tinh thần kỹ thuật thực dụng — một nơi lưu giữ gọn gàng mọi thứ gia
          đình đang dùng, tự lắp đặt, chia sẻ và vận hành hàng ngày.
        </p>
        <p>
          Thay vì để link mua hàng, bài viết kỹ thuật và các kênh mạng xã hội
          rơi rạc mỗi nền tảng một nơi, toàn bộ hệ sinh thái được quy về một
          website tạp chí điện tử tối giản, chạy kết hợp giữa Cloudflare Edge và
          máy chủ Mini PC tự host ngay tại nhà.
        </p>
      </div>

      {/* 4 nhanh thuong hieu */}
      <section className="mt-12 pt-8 editorial-rule">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-shuiro">
          Brand Architecture
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl font-medium text-sumi-900 mt-1">
          4 trụ cột trong hệ sinh thái HYTANO
        </h2>

        <div className="mt-6 divide-y divide-washi-300 border-y border-washi-300 bg-washi-50/70">
          {BRAND_PILLARS.map((pillar) => (
            <div key={pillar.code} className="p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-xl text-sumi-900">
                  <span className="font-mono text-xs text-sumi-400 mr-2.5">
                    {pillar.code}
                  </span>
                  {pillar.name}
                </h3>
                <span className={`font-mono text-xs ${pillar.accent}`}>
                  {pillar.handle}
                </span>
              </div>
              <p className="text-sm text-sumi-700 mt-2 leading-relaxed">
                {pillar.focus}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Cam ket minh bach */}
      <section className="mt-12 pt-8 editorial-rule">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-matcha">
          Editorial Policy
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl font-medium text-sumi-900 mt-1">
          Nguyên tắc minh bạch Affiliate &amp; AI
        </h2>

        <ul className="mt-5 space-y-3 text-sm text-sumi-700 leading-relaxed list-disc pl-5">
          <li>
            <strong>Ưu tiên trải nghiệm thật:</strong> Sản phẩm đưa lên{" "}
            <Link href="/do-dung" className="text-shuiro hover:underline">
              /do-dung
            </Link>{" "}
            đều được gắn nhãn rõ người kiểm chứng (Yến dùng trong bếp, Anh tự
            lắp đặt hoặc sản phẩm đồng hành cùng series phim Nhật).
          </li>
          <li>
            <strong>Công khai đường dẫn hoa hồng:</strong> Các nút mua Shopee,
            dịch vụ phần mềm tại{" "}
            <Link href="/phan-mem" className="text-shuiro hover:underline">
              /phan-mem
            </Link>{" "}
            và link rút gọn <code>/go/*</code> có thể chứa mã tiếp thị liên kết;
            giá bạn trả không thay đổi.
          </li>
          <li>
            <strong>Minh bạch nội dung AI:</strong> Khi sử dụng hình ảnh hoặc
            nhân vật AI minh họa trong video ngắn, chúng mình không mạo nhận là
            đánh giá từ khách hàng bên thứ ba.
          </li>
        </ul>
      </section>

      {/* Hop tac & Lien he */}
      <section className="mt-12 p-6 bg-washi-50 border border-washi-300">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-ai">
          Collaboration &amp; Booking
        </p>
        <h2 className="font-serif text-2xl text-sumi-900 mt-1">
          Liên hệ hợp tác nhãn hàng / MCN
        </h2>
        <p className="text-sm text-sumi-700 mt-2 leading-relaxed">
          Phù hợp với các nhãn hàng gia dụng thông minh, dụng cụ DIY, thiết bị
          mạng/Mini PC, sách/học liệu tiếng Nhật và gia vị ẩm thực. Chúng mình
          ưu tiên gửi mẫu trải nghiệm thật trước khi lên kịch bản review.
        </p>

        <div className="mt-5 pt-4 border-t border-washi-200 flex flex-wrap gap-3 font-mono text-xs">
          <a
            href="mailto:contact@hytano.com"
            className="px-4 py-2.5 bg-sumi-900 text-washi-50 hover:bg-shuiro transition-colors rounded-[3px]"
          >
            contact@hytano.com
          </a>
          <Link
            href="/kenh"
            className="px-4 py-2.5 border border-washi-400 text-sumi-900 hover:border-sumi-900 transition-colors rounded-[3px]"
          >
            Xem toàn bộ hệ kênh
          </Link>
          <a
            href={MEALIE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 border border-matcha/40 text-matcha hover:bg-matcha-soft/60 transition-colors rounded-[3px] inline-flex items-center gap-1"
          >
            Bếp Nhà Self-host <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
