import Link from "next/link";
import { HankoBadge } from "@/components/HankoBadge";

export default function NotFound() {
  return (
    <section className="py-16 max-w-reading">
      <div className="flex items-center gap-3">
        <HankoBadge label="404" />
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-sumi-500">
          Không tìm thấy trang
        </span>
      </div>

      <h1 className="font-serif text-4xl font-medium text-sumi-900 mt-4 leading-tight">
        Trang bạn tìm có thể đã dọn sang ngăn khác.
      </h1>
      <p className="text-base text-sumi-700 mt-3 leading-relaxed">
        Đường dẫn này chưa có nội dung hoặc đã được cập nhật lại trên hệ thống
        HYTANO. Bạn có thể quay về trang chủ hoặc xem nhanh các chuyên mục chính.
      </p>

      <div className="mt-8 flex flex-wrap gap-3 text-sm">
        <Link
          href="/"
          className="px-4 py-2 bg-sumi-900 text-washi-50 hover:bg-shuiro transition-colors rounded-[3px]"
        >
          Về trang chủ HYTANO
        </Link>
        <Link
          href="/do-dung"
          className="px-4 py-2 border border-washi-400 text-sumi-900 hover:border-sumi-900 transition-colors rounded-[3px]"
        >
          Xem đồ dùng Shopee Aff
        </Link>
        <Link
          href="/am-thuc"
          className="px-4 py-2 border border-washi-400 text-sumi-900 hover:border-sumi-900 transition-colors rounded-[3px]"
        >
          Đọc nhật ký Ẩm thực
        </Link>
      </div>
    </section>
  );
}
