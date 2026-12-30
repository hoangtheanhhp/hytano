import type { Metadata } from "next";
import { ChannelsDirectory } from "@/components/ChannelsDirectory";
import { getSocialChannels } from "@/lib/pocketbase";

export const metadata: Metadata = {
  title: "Hệ kênh SNS & Fanpage",
  description:
    "Danh bạ chính thức các kênh YouTube, TikTok, Facebook Page, Group và Instagram do gia đình Anh & Yến (HYTANO) quản lý.",
  alternates: {
    canonical: "/kenh",
  },
};

export default async function ChannelsPage() {
  const channels = await getSocialChannels();

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-ai">
        No. 02 · Directory
      </p>
      <h1 className="font-serif text-4xl font-medium text-sumi-900 mt-2">
        Danh bạ kênh mạng xã hội &amp; Fanpage
      </h1>
      <p className="text-sumi-700 mt-3 max-w-reading leading-relaxed">
        Tất cả các kênh TikTok, YouTube, Facebook Page, Group và Instagram thuộc
        hệ sinh thái HYTANO đều được xác thực tại danh sách này để tránh nhầm
        lẫn tài khoản giả mạo.
      </p>

      <ChannelsDirectory channels={channels} />
    </div>
  );
}
