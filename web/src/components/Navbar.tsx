"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { HankoBadge } from "./HankoBadge";

const NAV_ITEMS = [
  { href: "/do-dung", label: "Đồ dùng Aff" },
  { href: "/kenh", label: "Hệ kênh" },
  { href: "/phan-mem", label: "Phần mềm" },
  { href: "/lab", label: "HYTANO Lab" },
  { href: "/am-thuc", label: "Ẩm thực" },
  { href: "/gioi-thieu", label: "Giới thiệu" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-30 bg-washi-100/95 backdrop-blur-[2px] border-b border-washi-300">
      <div className="max-w-editorial mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <HankoBadge label="HY" />
          <div className="flex flex-col">
            <span className="font-serif text-xl font-medium tracking-tight text-sumi-900 leading-none">
              HYTANO
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-sumi-500 mt-0.5">
              Anh &amp; Yến Journal
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-sm py-1 transition-colors whitespace-nowrap border-b ${
                  active
                    ? "text-shuiro border-shuiro font-medium"
                    : "text-sumi-700 border-transparent hover:text-shuiro"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Đóng menu" : "Mở menu điều hướng"}
          className="md:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center border border-washi-300 text-sumi-900 hover:border-sumi-900 rounded-[3px] transition-colors"
        >
          {mobileOpen ? (
            <X className="w-4 h-4" />
          ) : (
            <Menu className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Điều hướng di động"
          className="md:hidden border-t border-washi-300 bg-washi-50 px-5 py-3"
        >
          <div className="flex flex-col divide-y divide-washi-200">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`py-3 text-sm flex items-center justify-between ${
                    active
                      ? "text-shuiro font-medium"
                      : "text-sumi-700 hover:text-sumi-900"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[11px] text-sumi-400">
                    {item.href}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
