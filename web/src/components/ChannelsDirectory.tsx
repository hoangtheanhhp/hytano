"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { SocialChannel } from "@/lib/pocketbase";

interface ChannelsDirectoryProps {
  channels: SocialChannel[];
}

type PlatformGroup = "all" | "YouTube" | "TikTok" | "Facebook" | "Instagram";

const PLATFORM_TABS: { value: PlatformGroup; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "YouTube", label: "YouTube" },
  { value: "TikTok", label: "TikTok" },
  { value: "Facebook", label: "Facebook" },
  { value: "Instagram", label: "Instagram" },
];

function matchPlatform(platform: SocialChannel["platform"], group: PlatformGroup) {
  if (group === "all") return true;
  if (group === "Facebook") {
    return platform === "Facebook Page" || platform === "Facebook Group";
  }
  return platform === group;
}

export function ChannelsDirectory({ channels }: ChannelsDirectoryProps) {
  const [selectedPlatform, setSelectedPlatform] =
    useState<PlatformGroup>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return channels.filter((ch) => {
      if (!matchPlatform(ch.platform, selectedPlatform)) return false;
      if (!q) return true;
      return `${ch.brand} ${ch.platform} ${ch.handle} ${ch.description}`
        .toLowerCase()
        .includes(q);
    });
  }, [channels, selectedPlatform, query]);

  return (
    <div className="mt-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-washi-300">
        <div
          role="tablist"
          aria-label="Lọc theo nền tảng"
          className="flex flex-wrap gap-2"
        >
          {PLATFORM_TABS.map((tab) => {
            const active = selectedPlatform === tab.value;
            const count = channels.filter((ch) =>
              matchPlatform(ch.platform, tab.value)
            ).length;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedPlatform(tab.value)}
                className={`min-h-[40px] px-3.5 py-2 text-xs font-mono tracking-wide rounded-[3px] border transition-colors inline-flex items-center gap-2 ${
                  active
                    ? "bg-sumi-900 text-washi-50 border-sumi-900"
                    : "bg-washi-50 text-sumi-700 border-washi-300 hover:border-sumi-900 hover:text-sumi-900"
                }`}
              >
                <span>{tab.label}</span>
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
            placeholder="Tìm tên kênh, @handle..."
            aria-label="Tìm kiếm kênh mạng xã hội"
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

      {filtered.length === 0 ? (
        <div className="mt-8 p-8 bg-washi-50 border border-washi-300 text-center">
          <p className="font-serif text-xl text-sumi-900">
            Không tìm thấy kênh phù hợp
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedPlatform("all");
              setQuery("");
            }}
            className="mt-4 px-4 py-2 text-xs font-mono bg-sumi-900 text-washi-50 hover:bg-shuiro rounded-[3px] transition-colors"
          >
            Xem toàn bộ danh bạ
          </button>
        </div>
      ) : (
        <div className="mt-8 divide-y divide-washi-300 border-y border-washi-300 bg-washi-50">
          {filtered.map((ch) => (
            <a
              key={ch.id}
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              data-umami-event="click-social-channel"
              data-umami-event-channel={ch.brand}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-washi-200/40 transition-colors group"
            >
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-ai">
                  <span>{ch.platform}</span>
                  <span>·</span>
                  <span className="text-sumi-500">{ch.handle}</span>
                </div>
                <h2 className="font-serif text-2xl text-sumi-900 group-hover:text-shuiro transition-colors mt-1">
                  {ch.brand}
                </h2>
                <p className="text-sm text-sumi-700 mt-1">{ch.description}</p>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-shuiro shrink-0">
                Mở kênh <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
