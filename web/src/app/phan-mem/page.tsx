import type { Metadata } from "next";
import { SoftwareDirectory } from "@/components/SoftwareDirectory";
import { getSoftwareReferrals } from "@/lib/pocketbase";

export const metadata: Metadata = {
  title: "Phần mềm & Dịch vụ Refer",
  description:
    "Các công cụ self-host, dịch vụ Cloud/VPS và phần mềm sáng tạo nội dung gia đình Anh & Yến đang dùng thực tế kèm ưu đãi giới thiệu.",
  alternates: {
    canonical: "/phan-mem",
  },
};

export default async function SoftwarePage() {
  const softwares = await getSoftwareReferrals();

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-ai">
        No. 03 · Toolkit &amp; Referrals
      </p>
      <h1 className="font-serif text-4xl font-medium text-sumi-900 mt-2">
        Phần mềm đang dùng &amp; giới thiệu
      </h1>
      <p className="text-sumi-700 mt-3 max-w-reading leading-relaxed">
        Các công cụ self-host, dịch vụ đám mây và phần mềm hỗ trợ làm nội dung
        có kèm ưu đãi giới thiệu khi bạn đăng ký qua link của HYTANO.
      </p>

      <SoftwareDirectory softwares={softwares} />
    </div>
  );
}
