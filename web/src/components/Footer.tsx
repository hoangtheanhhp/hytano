import Link from "next/link";
import { MEALIE_URL } from "@/lib/pocketbase";

export function Footer() {
  return (
    <footer className="border-t border-washi-300 mt-16 bg-washi-50/70">
      <div className="max-w-editorial mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row justify-between gap-6 text-sm text-sumi-500">
        <div>
          <p className="font-serif text-base text-sumi-900">
            HYTANO — Hệ sinh thái gia đình Anh &amp; Yến
          </p>
          <p className="mt-1 max-w-md leading-relaxed">
            Ghi chép những món đồ đáng mua, tài liệu DIY/Self-host, mạng lưới kênh nội dung và căn bếp tự host tại nhà.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 items-start font-mono text-xs">
          <Link href="/do-dung" className="hover:text-shuiro">
            /do-dung
          </Link>
          <Link href="/kenh" className="hover:text-shuiro">
            /kenh
          </Link>
          <Link href="/phan-mem" className="hover:text-shuiro">
            /phan-mem
          </Link>
          <Link href="/lab" className="hover:text-shuiro">
            /lab
          </Link>
          <Link href="/am-thuc" className="hover:text-shuiro">
            /am-thuc
          </Link>
          <Link href="/gioi-thieu" className="hover:text-shuiro">
            /gioi-thieu
          </Link>
          <a
            href={MEALIE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-matcha hover:underline"
          >
            Bếp Nhà (Mealie) ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
