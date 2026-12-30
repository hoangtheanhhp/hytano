import PocketBase from "pocketbase";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3110"
).replace(/\/$/, "");
export const PB_URL = (
  process.env.NEXT_PUBLIC_POCKETBASE_URL || "http://localhost:3115"
).replace(/\/$/, "");
// Khi chay Next.js trong Docker Compose, server-side RSC goi PocketBase qua DNS noi bo (vd: http://pocketbase:8090)
// trong khi trinh duyet van dung PB_URL (http://localhost:3115 hoac domain public)
const PB_INTERNAL_URL = (
  process.env.POCKETBASE_INTERNAL_URL || PB_URL
).replace(/\/$/, "");
export const MEALIE_URL = (
  process.env.NEXT_PUBLIC_MEALIE_URL || "http://localhost:3116"
).replace(/\/$/, "");

export function createPocketBaseClient() {
  const pb = new PocketBase(PB_URL);
  pb.autoCancellation(false);
  return pb;
}

export function getPocketBaseFileUrl(
  collection: string,
  recordId: string,
  filename?: string,
  thumb?: string
): string | undefined {
  if (!filename) return undefined;
  const base = `${PB_URL}/api/files/${encodeURIComponent(collection)}/${encodeURIComponent(recordId)}/${encodeURIComponent(filename)}`;
  return thumb ? `${base}?thumb=${encodeURIComponent(thumb)}` : base;
}

export type AffiliateCategory =
  | "yen-gia-dung"
  | "anh-diy-tech"
  | "phim-nhat-sach";

export const AFFILIATE_CATEGORY_LABELS: Record<AffiliateCategory, string> = {
  "yen-gia-dung": "Yến Gia Dụng",
  "anh-diy-tech": "Anh DIY & Tech",
  "phim-nhat-sach": "Sách & Phim Nhật",
};

export interface AffiliateProduct {
  id: string;
  name: string;
  category: AffiliateCategory;
  priceLabel: string;
  shortReview: string;
  shopeeUrl: string;
  shortSlug?: string;
  badge?: string;
  thumbnailUrl?: string;
}

export interface SocialChannel {
  id: string;
  brand: string;
  platform:
    | "TikTok"
    | "YouTube"
    | "Facebook Page"
    | "Facebook Group"
    | "Instagram"
    | "Threads"
    | "Shopee Video";
  handle: string;
  description: string;
  url: string;
}

export interface SoftwareReferral {
  id: string;
  name: string;
  category: "Self-Host" | "Cloud / VPS" | "AI & Content" | "Tài chính / Tiện ích";
  perk: string;
  whyWeUseIt: string;
  referralUrl: string;
  shortSlug?: string;
}

export interface ShortLink {
  slug: string;
  targetUrl: string;
  label: string;
  category: "shopee-aff" | "software-ref" | "channel" | "community" | "other";
}

export interface LabStep {
  title: string;
  detail: string;
  warning?: string;
  codeTitle?: string;
  codeLang?: string;
  code?: string;
}

export interface LabGuide {
  id: string;
  slug: string;
  title: string;
  category: "DIY Gia Đình" | "Self-Host / Proxmox" | "Nội Địa Trung";
  difficulty: "Dễ (30 phút)" | "Trung bình (1 giờ)" | "Nâng cao";
  estimatedSavings?: string;
  date: string;
  summary: string;
  toolsNeeded: string[];
  steps: LabStep[];
  relatedShortSlug?: string;
  relatedProductLabel?: string;
}

export interface FoodArticle {
  id: string;
  slug: string;
  title: string;
  date: string;
  tag: string;
  excerpt: string;
  author: string;
  readingTimeMinutes: number;
  paragraphs: string[];
  htmlContent?: string;
  coverUrl?: string;
  mealieRecipeUrl?: string;
}

// -----------------------------------------------------------------------------
// Du lieu mau mac dinh (Fallback an toan khi Mini PC dang tat hoac chua nap DB)
// -----------------------------------------------------------------------------
export const MOCK_AFFILIATE_PRODUCTS: AffiliateProduct[] = [
  {
    id: "aff-01",
    name: "Máy lọc nước âm tủ Karofi KAQ-U50K",
    category: "anh-diy-tech",
    priceLabel: "~2.500.000đ",
    shortReview:
      "Tự lắp dưới chậu rửa trong 30 phút, tiết kiệm vài trăm nghìn tiền công thợ, đóng cánh tủ gọn đẹp.",
    shopeeUrl: "https://shopee.vn",
    shortSlug: "karofi-u50k",
    badge: "Anh tự lắp",
  },
  {
    id: "aff-02",
    name: "Kệ gia vị thép sơn tĩnh điện tối giản kiểu Nhật",
    category: "yen-gia-dung",
    priceLabel: "~285.000đ",
    shortReview:
      "Yến dùng 6 tháng trong bếp không gỉ sét, gom gọn chai lọ nên mặt đá bếp thoáng hẳn.",
    shopeeUrl: "https://shopee.vn",
    shortSlug: "ke-gia-vi-nhat",
    badge: "Yến khuyên dùng",
  },
  {
    id: "aff-03",
    name: "Bộ tiểu thuyết gốc & Sách Shadowing tiếng Nhật",
    category: "phim-nhat-sach",
    priceLabel: "~145.000đ",
    shortReview:
      "Tài liệu đồng hành cùng series luyện nói và phân tích thoại J-Drama trên Sau 9 Giờ Nhật.",
    shopeeUrl: "https://shopee.vn",
    shortSlug: "sach-shadowing",
    badge: "Sau 9 Giờ Nhật",
  },
  {
    id: "aff-04",
    name: "Mini PC N100 chạy Proxmox & Home Assistant 24/7",
    category: "anh-diy-tech",
    priceLabel: "~3.200.000đ",
    shortReview:
      "Ăn điện dưới 10W, chạy êm ru cả PocketBase, Mealie, Umami và Immich lưu ảnh gia đình.",
    shopeeUrl: "https://shopee.vn",
    shortSlug: "minipc-n100",
    badge: "Homelab 24/7",
  },
  {
    id: "aff-05",
    name: "Hộp thủy tinh chia đồ sơ chế tủ lạnh nắp gioăng kín",
    category: "yen-gia-dung",
    priceLabel: "~195.000đ",
    shortReview:
      "Sơ chế rau thịt cuối tuần để tủ lạnh không ám mùi, cho thẳng vào lò vi sóng hoặc nồi chiên.",
    shopeeUrl: "https://shopee.vn",
    shortSlug: "hop-thuy-tinh",
    badge: "Yến dùng mỗi ngày",
  },
  {
    id: "aff-06",
    name: "Sốt chấm mè rang & nước dùng Dashi nội địa Nhật",
    category: "phim-nhat-sach",
    priceLabel: "~110.000đ",
    shortReview:
      "Món gia vị xuất hiện liên tục trong các tập phim ẩm thực đêm khuya, nấu canh miso rất nhanh.",
    shopeeUrl: "https://shopee.vn",
    shortSlug: "sot-me-dashi",
    badge: "Soi đồ trong phim",
  },
];

export const MOCK_SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: "sn-01",
    brand: "HYTANO • Thế Anh IT",
    platform: "YouTube",
    handle: "@hytanolab",
    description:
      "DIY đồ gia đình, độ Mini PC, Proxmox, Home Assistant và giải mã đồ nội địa Trung.",
    url: "https://youtube.com",
  },
  {
    id: "sn-02",
    brand: "Yến Mua Đồ",
    platform: "TikTok",
    handle: "@yenmuado",
    description:
      "Review thực tế đồ gia dụng, bếp núc & sắp xếp nhà cửa — đáng tiền khen, phí tiền chê.",
    url: "https://tiktok.com",
  },
  {
    id: "sn-03",
    brand: "Sau 9 Giờ Nhật",
    platform: "Facebook Page",
    handle: "@sau9gionhat",
    description:
      "Chuyện phim J-Drama đêm khuya, diễn viên Nhật và luyện Shadowing tiếng Nhật.",
    url: "https://facebook.com",
  },
  {
    id: "sn-04",
    brand: "Trong Hẻm Dorama",
    platform: "Facebook Group",
    handle: "Phòng Chiếu & Tám Phim",
    description:
      "Cộng đồng fan cứng thảo luận phim Nhật và chia sẻ bản thoại song ngữ.",
    url: "https://facebook.com",
  },
  {
    id: "sn-05",
    brand: "Gia đình Anh Yến",
    platform: "Instagram",
    handle: "@hytano.home",
    description:
      "Nhật ký ảnh đời thường, góc bếp cuối tuần và những dự án tự làm trong nhà.",
    url: "https://instagram.com",
  },
];

export const MOCK_SOFTWARE_REFS: SoftwareReferral[] = [
  {
    id: "sw-01",
    name: "Cloudflare Pages & Zero Trust Tunnel",
    category: "Self-Host",
    perk: "Miễn phí cho dự án cá nhân",
    whyWeUseIt:
      "Trái tim kết nối frontend với Mini PC ở nhà mà không cần mở port router.",
    referralUrl: "https://cloudflare.com",
    shortSlug: "cloudflare",
  },
  {
    id: "sw-02",
    name: "Vultr / Hetzner VPS",
    category: "Cloud / VPS",
    perk: "Tặng credit dùng thử qua link giới thiệu",
    whyWeUseIt:
      "Dùng làm node dự phòng và chạy dịch vụ nhẹ bên ngoài homelab.",
    referralUrl: "https://hetzner.com",
    shortSlug: "hetzner",
  },
  {
    id: "sw-03",
    name: "CapCut Pro & Công cụ AI Content",
    category: "AI & Content",
    perk: "Ưu đãi gói sáng tạo",
    whyWeUseIt:
      "Quy trình dựng video dọc 9:16 theo lô đa nền tảng của hai vợ chồng.",
    referralUrl: "https://capcut.com",
    shortSlug: "capcut",
  },
];

export const MOCK_SHORT_LINKS: ShortLink[] = [
  {
    slug: "bep-nha",
    targetUrl: MEALIE_URL,
    label: "Sổ tay công thức Bếp Nhà Anh & Yến (Mealie)",
    category: "community",
  },
  {
    slug: "yen-gia-dung",
    targetUrl: "/do-dung?nhom=yen-gia-dung",
    label: "Danh mục đồ gia dụng Yến khuyên dùng",
    category: "shopee-aff",
  },
  {
    slug: "anh-diy",
    targetUrl: "/do-dung?nhom=anh-diy-tech",
    label: "Danh mục thiết bị DIY & Tech của Anh",
    category: "shopee-aff",
  },
  {
    slug: "phim-nhat",
    targetUrl: "/do-dung?nhom=phim-nhat-sach",
    label: "Sách gốc & đồ chuẩn Nhật — Sau 9 Giờ Nhật",
    category: "shopee-aff",
  },
  {
    slug: "group-dorama",
    targetUrl: "https://facebook.com",
    label: "Group Trong Hẻm Dorama",
    category: "community",
  },
];

export const MOCK_LAB_GUIDES: LabGuide[] = [
  {
    id: "lab-01",
    slug: "tu-lap-may-loc-nuoc-karofi-u50k",
    title: "Tự lắp máy lọc nước âm tủ Karofi KAQ-U50K trong 30 phút",
    category: "DIY Gia Đình",
    difficulty: "Dễ (30 phút)",
    estimatedSavings: "Tiết kiệm ~300.000đ – 500.000đ tiền công thợ",
    date: "2026-12-22",
    summary:
      "Quy trình 4 bước từ khóa van nước, quấn băng tan, đi 4 đường dây cắm nhanh không rò nước đến xả màng lọc đúng kỹ thuật cho nhà mới.",
    toolsNeeded: [
      "Mỏ lết hoặc cờ lê 17–22mm",
      "Cuộn băng tan (PTFE) — quấn 5 đến 7 vòng",
      "Dao rọc giấy hoặc kéo cắt ống nước thẳng góc",
      "Chậu nhỏ và khăn lau gầm tủ bếp",
    ],
    steps: [
      {
        title: "Bước 1: Khóa van nước tổng & bóc sạch màng nilon lõi lọc",
        detail:
          "Khóa chặt van cấp nước lạnh dưới bồn rửa và xả thử vòi bếp cho hết áp dư. Kiểm tra toàn bộ các lõi lọc thô 1–2–3 bên trong máy: nếu còn lớp nilon bọc bảo quản thì bắt buộc bóc sạch trước khi vặn lại cốc lọc.",
      },
      {
        title: "Bước 2: Lắp bộ chia nước chữ T & cố định vòi tinh khiết",
        detail:
          "Quấn 5–7 vòng băng tan theo chiều kim đồng hồ vào ren bộ chia nước rồi siết vừa tay vào đầu cấp dưới chậu rửa. Cố định vòi lấy nước tinh khiết lên lỗ khoan sẵn trên mặt chậu inox hoặc mặt đá, kiểm tra gioăng cao su phẳng khít.",
      },
      {
        title: "Bước 3: Đi 4 đường dây cắm nhanh (Quick-Connect)",
        detail:
          "Đấu đúng 4 cổng hãng đã dán tem: nước cấp vào máy, nước tinh khiết lên vòi, dây nối bình áp và dây nước thải luồn gọn vào ống thoát xi-phông.",
        warning:
          "Lỗi 90% người mới hay dính: Cắm dây phải ấn sâu kịch tay (khoảng 1.5 cm), giật ngược nhẹ không tuột rồi mới gài chốt khóa xanh. Cắm hờ sẽ bung dây gây ngập tủ bếp ngay khi mở van.",
      },
      {
        title: "Bước 4: Mở van thử rò & xả rửa màng lọc 1–2 tiếng đầu",
        detail:
          "Mở van từ từ, cắm nguồn điện và dùng giấy ăn khô thấm thử từng khớp nối trong 5 phút. Sau đó mở vòi xả bỏ nước liên tục trong 1–2 tiếng đầu tiên để đẩy sạch bụi than hoạt tính và dung dịch bảo quản màng RO trước khi uống.",
      },
    ],
    relatedShortSlug: "karofi-u50k",
    relatedProductLabel: "Xem máy Karofi KAQ-U50K trên Shopee",
  },
  {
    id: "lab-02",
    slug: "mini-pc-n100-proxmox-cloudflare-tunnel",
    title: "Dựng Homelab Mini PC N100 chạy PocketBase, Mealie & Umami qua Cloudflare Tunnel",
    category: "Self-Host / Proxmox",
    difficulty: "Trung bình (1 giờ)",
    estimatedSavings: "Tiết kiệm ~300.000đ/tháng phí VPS & SaaS",
    date: "2026-12-26",
    summary:
      "Cấu trúc thực tế đang vận hành backend cho hytano.com trên Mini PC N100 ăn điện dưới 10W: không mở port router, cô lập database và bảo vệ trang quản trị bằng Cloudflare Access OTP.",
    toolsNeeded: [
      "Mini PC Intel N100 (RAM tối thiểu 8GB, SSD 256GB)",
      "Docker & Docker Compose v2 (trên Ubuntu Server hoặc LXC Proxmox)",
      "Tài khoản Cloudflare miễn phí đã trỏ DNS domain",
    ],
    steps: [
      {
        title: "Bước 1: Chuẩn bị biến môi trường & sinh khóa bảo mật",
        detail:
          "Sao chép mẫu biến môi trường trong thư mục infra/ và sinh khóa ngẫu nhiên chuẩn độ dài (32 ký tự hex cho PocketBase encryption key, 48 ký tự cho mật khẩu Postgres và APP_SECRET Umami).",
        codeTitle: "infra/.env setup",
        codeLang: "bash",
        code: "cd infra\ncp env.example .env\nopenssl rand -hex 16   # PB_ENCRYPTION_KEY\nopenssl rand -hex 24   # UMAMI_DB_PASSWORD & UMAMI_APP_SECRET",
      },
      {
        title: "Bước 2: Kiểm toán bảo mật Compose trước khi chạy",
        detail:
          "Chạy docker compose config với cờ --no-interpolate để kiểm tra cú pháp mà không làm lộ biến bí mật, đồng thời kiểm toán bằng compose_audit.py.",
        codeTitle: "Kiểm tra & khởi chạy stack",
        codeLang: "bash",
        code: "docker compose config --no-interpolate > /dev/null\ndocker compose up -d\ndocker compose ps",
      },
      {
        title: "Bước 3: Định tuyến 3 subdomain qua Cloudflare Tunnel",
        detail:
          "Trong Cloudflare Zero Trust → Networks → Tunnels, tạo 3 Public Hostnames trỏ vào mạng Docker nội bộ (api -> http://pocketbase:8090, bep -> http://mealie:9000, stats -> http://umami:3000) mà không cần mở bất kỳ cổng nào trên modem nhà mạng.",
        warning:
          "Bắt buộc tạo Cloudflare Access Application (Email OTP) chặn đường dẫn /_/* trên subdomain api và khóa toàn bộ dashboard stats (chỉ bypass /script.js và /api/send).",
      },
      {
        title: "Bước 4: Import 6 bảng dữ liệu & bật backup hàng đêm",
        detail:
          "Mở PocketBase Admin → Settings → Import collections chọn infra/pb_schema.json, sau đó đặt cronjob chạy infra/scripts/backup-minipc.sh mỗi 3h sáng đẩy bản nén lên Cloudflare R2.",
        codeTitle: "Crontab backup tự động 3h sáng",
        codeLang: "bash",
        code: "0 3 * * * /opt/hytano/infra/scripts/backup-minipc.sh >> /var/log/hytano-backup.log 2>&1",
      },
    ],
    relatedShortSlug: "minipc-n100",
    relatedProductLabel: "Xem Mini PC N100 tham khảo",
  },
  {
    id: "lab-03",
    slug: "jellyfin-arr-suite-rap-phim-tai-gia-mini-pc-n100",
    title:
      "Từ bỏ cảnh đóng tiền 4 gói xem phim mỗi tháng — Tự dựng rạp phim tại gia trên Mini PC N100 với Jellyfin & *Arr Suite",
    category: "Self-Host / Proxmox",
    difficulty: "Dễ (30 phút)",
    estimatedSavings: "Tiết kiệm ~400.000đ – 600.000đ/tháng phí thuê bao",
    date: "2026-12-28",
    summary:
      "Vì sao nhà Anh & Yến bỏ bớt các gói xem phim lặt vặt để chuyển sang kho media mã nguồn mở chạy 24/7 trên Mini PC N100, giải thích vai trò từng app trong *Arr Suite kiểu kể cho vợ nghe và tính thẳng chi phí điện/ổ cứng.",
    toolsNeeded: [
      "Mini PC Intel N100 (RAM 16GB, SSD NVMe cài sẵn Proxmox hoặc Ubuntu Server)",
      "Ổ cứng HDD 4TB chuyên chạy 24/7 (dòng NAS/Surveillance) cho thư viện media",
      "Smart TV (Android TV / Apple TV) hoặc điện thoại cài app Jellyfin miễn phí",
    ],
    steps: [
      {
        title: "Bước 1: Hiểu đúng bức tranh 5 mảnh ghép trong *Arr Suite",
        detail:
          "Đừng để hàng loạt cái tên na ná nhau làm ngợp. Cứ hình dung đây là một đội quản gia tự động cho thư viện gia đình: Jellyfin làm màn chiếu thay Netflix (miễn phí 100%, không đòi mua Pass để bật Intel QuickSync); Jellyseerr là cuốn menu để vợ Yến cầm điện thoại bấm Request; Sonarr & Radarr làm thủ kho gom đúng mùa/tập phim bộ và phim lẻ; Prowlarr làm tổng đài đồng bộ cấu hình một lần cho cả Sonarr lẫn Radarr; còn Bazarr lo tự động đồng bộ phụ đề tiếng Việt hoặc song ngữ Nhật – Việt.",
      },
      {
        title: "Bước 2: Soi kỹ bài toán chi phí — Đáng tiền khen, phí tiền chê",
        detail:
          "Đầu tư 1 lần gồm Mini PC N100 (~3,2 triệu, dùng chung cho cả Immich lưu ảnh gia đình, Home Assistant và PocketBase của hytano.com) + ổ cứng HDD lưu trữ. Chi phí duy trì hàng tháng chỉ tốn khoảng 20.000 – 30.000đ tiền điện (ăn dưới 10W), không quảng cáo và không giới hạn thiết bị trong Wi-Fi gia đình.",
        warning:
          "Nói thẳng điểm trừ: Bạn cần bỏ ra 1 buổi tối cuối tuần đầu tiên để dựng chuẩn chỉnh và tự lo ổ cứng nếu sưu tầm bản 4K HDR. Nếu nhà bạn chỉ thỉnh thoảng xem vài bộ hot trên đúng 1 nền tảng thì cứ thuê gói sẵn cho nhàn, đừng tự bày vẽ.",
      },
      {
        title: "Bước 3: Chốt kiến trúc trước khi bấm lệnh dựng Docker",
        detail:
          "Giữ mọi trang quản trị kỹ thuật (Prowlarr, Sonarr, Radarr, Bazarr) đóng kín ở localhost/VPN nội bộ; chỉ mở Jellyfin (:8096) và Jellyseerr (:5055) ra mạng LAN cho TV phòng khách và điện thoại gia đình sử dụng dễ dàng như app thương mại.",
      },
    ],
    relatedShortSlug: "minipc-n100",
    relatedProductLabel: "Xem cấu hình Mini PC N100 chạy 24/7",
  },
  {
    id: "lab-04",
    slug: "docker-compose-jellyfin-arr-suite-tranh-loi-nhan-doi-o-cung",
    title:
      "Dựng trọn bộ Jellyfin + *Arr Suite bằng Docker Compose trong 30 phút (và lỗi chí mạng khiến 90% người mới bị nhân đôi ổ cứng)",
    category: "Self-Host / Proxmox",
    difficulty: "Trung bình (1 giờ)",
    estimatedSavings: "Tiết kiệm 50% dung lượng HDD & giữ tuổi thọ ổ đĩa",
    date: "2026-12-28",
    summary:
      "Hướng dẫn cấu trúc thư mục 1 gốc /data duy nhất theo chuẩn TRaSH Guides để bật Hardlinks tức thì, kèm file docker-compose.yml đã pin phiên bản, bật Intel QuickSync trên N100 và giới hạn RAM an toàn.",
    toolsNeeded: [
      "Máy chủ Mini PC N100 đã cài Docker & Docker Compose v2",
      "Ổ cứng lưu trữ gắn cố định tại /mnt/media-hdd (khuyến nghị ext4)",
      "Kiểm tra GID nhóm render trên host bằng lệnh: getent group render",
    ],
    steps: [
      {
        title: "Bước 1: Tạo cấu trúc thư mục 1 gốc /data duy nhất (Sống còn)",
        detail:
          "Gom cả thư mục tải tạm và thư viện sạch về chung một gốc /mnt/media-hdd/data rồi mount duy nhất một dòng /mnt/media-hdd/data:/data vào các container xử lý tệp. Khi cùng một filesystem, Sonarr và Radarr sẽ tạo Hardlink tức thì chưa tới 1 giây mà không tốn thêm 1MB dung lượng thừa nào.",
        warning:
          "Lỗi chí mạng 90% người mới dính: Mount 3 volume rời (/downloads, /movies, /tv) khiến Linux trong container hiểu là 3 ổ đĩa khác nhau — mọi tệp 20GB sẽ bị copy nhân đôi gây đầy ổ và cày nát đĩa cứng.",
        codeTitle: "Khởi tạo cây thư mục chuẩn Hardlinks",
        codeLang: "bash",
        code: "sudo mkdir -p /mnt/media-hdd/data/{downloads/{movies,tv},media/{movies,tv}}\nsudo chown -R 1000:1000 /mnt/media-hdd/data",
      },
      {
        title: "Bước 2: Chuẩn bị file docker-compose.yml tinh gọn cho Mini PC N100",
        detail:
          "File bên dưới đã khóa phiên bản rõ ràng (tránh :latest), giới hạn RAM tổng gọn nhẹ cho Mini PC 16GB, truyền /dev/dri để bật Intel QuickSync giải mã 4K/AV1 mượt mà và khóa các trang quản trị *Arr về 127.0.0.1.",
        codeTitle: "docker-compose.yml (hytano-media)",
        codeLang: "yaml",
        code: "name: hytano-media\n\nservices:\n  jellyfin:\n    image: jellyfin/jellyfin:10.10.3\n    restart: unless-stopped\n    user: \"1000:1000\"\n    group_add:\n      - \"109\" # Thay bằng GID nhóm render (getent group render)\n    devices:\n      - /dev/dri:/dev/dri\n    environment:\n      TZ: Asia/Ho_Chi_Minh\n    volumes:\n      - ./config/jellyfin:/config\n      - ./cache/jellyfin:/cache\n      - /mnt/media-hdd/data/media:/data/media:ro\n    ports:\n      - \"192.168.1.21:8096:8096\"\n    deploy:\n      resources:\n        limits:\n          memory: 2048M\n    networks: [media-net]\n\n  jellyseerr:\n    image: fallenbagel/jellyseerr:2.2.3\n    restart: unless-stopped\n    environment:\n      TZ: Asia/Ho_Chi_Minh\n    volumes:\n      - ./config/jellyseerr:/app/config\n    ports:\n      - \"192.168.1.21:5055:5055\"\n    deploy:\n      resources:\n        limits:\n          memory: 512M\n    networks: [media-net]\n\n  prowlarr:\n    image: lscr.io/linuxserver/prowlarr:1.28.2\n    restart: unless-stopped\n    environment: { PUID: 1000, PGID: 1000, TZ: Asia/Ho_Chi_Minh }\n    volumes: [\"./config/prowlarr:/config\"]\n    ports: [\"127.0.0.1:9696:9696\"]\n    deploy: { resources: { limits: { memory: 512M } } }\n    networks: [media-net]\n\n  sonarr:\n    image: lscr.io/linuxserver/sonarr:4.0.11\n    restart: unless-stopped\n    environment: { PUID: 1000, PGID: 1000, TZ: Asia/Ho_Chi_Minh }\n    volumes: [\"./config/sonarr:/config\", \"/mnt/media-hdd/data:/data\"]\n    ports: [\"127.0.0.1:8989:8989\"]\n    deploy: { resources: { limits: { memory: 512M } } }\n    networks: [media-net]\n\n  radarr:\n    image: lscr.io/linuxserver/radarr:5.16.3\n    restart: unless-stopped\n    environment: { PUID: 1000, PGID: 1000, TZ: Asia/Ho_Chi_Minh }\n    volumes: [\"./config/radarr:/config\", \"/mnt/media-hdd/data:/data\"]\n    ports: [\"127.0.0.1:7878:7878\"]\n    deploy: { resources: { limits: { memory: 512M } } }\n    networks: [media-net]\n\n  bazarr:\n    image: lscr.io/linuxserver/bazarr:1.5.1\n    restart: unless-stopped\n    environment: { PUID: 1000, PGID: 1000, TZ: Asia/Ho_Chi_Minh }\n    volumes: [\"./config/bazarr:/config\", \"/mnt/media-hdd/data/media:/data/media\"]\n    ports: [\"127.0.0.1:6767:6767\"]\n    deploy: { resources: { limits: { memory: 512M } } }\n    networks: [media-net]\n\nnetworks:\n  media-net:\n    driver: bridge",
      },
      {
        title: "Bước 3: Bật Intel QuickSync (QSV) trên Jellyfin",
        detail:
          "Khởi chạy stack bằng docker compose up -d, mở Jellyfin tại cổng 8096 → Dashboard → Playback → Transcoding → chọn Intel QuickSync (QSV) và tích bật giải mã phần cứng H.264 / HEVC / AV1. Nhờ iGPU trên chip N100, CPU chỉ loanh quanh 10–15% kể cả khi cần transcode.",
      },
      {
        title: "Bước 4: Nối dây nội bộ Prowlarr → Sonarr/Radarr → Bazarr & Jellyseerr",
        detail:
          "Vào Prowlarr → Settings → Apps kết nối http://sonarr:8989 và http://radarr:7878 bằng API Key. Trong Sonarr & Radarr (Settings → Media Management) tích chọn Use Hardlinks instead of Copy và trỏ Root Folder về /data/media/tv và /data/media/movies. Cuối cùng nối Bazarr (ưu tiên tiếng Việt + tiếng Nhật) và đăng nhập Jellyseerr bằng tài khoản Jellyfin là hoàn tất.",
      },
    ],
    relatedShortSlug: "minipc-n100",
    relatedProductLabel: "Xem Mini PC N100 chạy mượt Intel QuickSync",
  },
  {
    id: "lab-05",
    slug: "kinh-nghiem-3-thang-jellyfin-tailscale-khong-dung-cloudflare-tunnel",
    title:
      "Sau 3 tháng dùng rạp phim tự host tại nhà — Đừng đẩy Jellyfin qua Cloudflare Tunnel, cách xem từ xa mượt và phần cứng đáng nâng cấp",
    category: "Self-Host / Proxmox",
    difficulty: "Dễ (30 phút)",
    estimatedSavings: "Tránh khóa tài khoản Cloudflare & giữ CPU dưới 3%",
    date: "2026-12-28",
    summary:
      "4 kinh nghiệm xương máu sau 3 tháng vận hành Jellyfin + *Arr Suite thực tế cho gia đình: tách Jellyseerr qua Cloudflare Tunnel và stream Jellyfin qua Tailscale, tối ưu Direct Play cho TV phòng khách và chọn ổ cứng chạy 24/7.",
    toolsNeeded: [
      "Tài khoản Tailscale miễn phí (hỗ trợ tối đa 100 thiết bị cá nhân)",
      "App Jellyfin / Swiftfin / Infuse trên Android TV, Apple TV hoặc điện thoại",
      "Ổ cứng dòng NAS/Surveillance hoặc box ổ cứng nhôm có nguồn rời",
    ],
    steps: [
      {
        title: "Bước 1: Tách luồng mạng — Tuyệt đối không stream video qua Cloudflare Tunnel",
        detail:
          "Cloudflare Tunnel cực ngon cho web nhẹ như PocketBase, Mealie, Umami và giao diện đặt phim Jellyseerr (bọc thêm Cloudflare Access Email OTP). Nhưng với luồng video nặng của Jellyfin, hãy cài Tailscale lên Mini PC và điện thoại/iPad để tạo hầm VPN WireGuard ngang hàng trực tiếp về nhà mà không cần mở port router.",
        warning:
          "Stream phim 4K đều đặn qua Cloudflare Tunnel miễn phí dễ vi phạm chính sách băng thông CDN không phải HTML — nhẹ thì giật xoay vòng, nặng thì có nguy cơ bị khóa tài khoản Cloudflare ảnh hưởng lây cả domain chính.",
        codeTitle: "Cài đặt Tailscale trên Mini PC Ubuntu/Debian",
        codeLang: "bash",
        code: "curl -fsSL https://tailscale.com/install.sh | sh\nsudo tailscale up",
      },
      {
        title: "Bước 2: Tối ưu Direct Play để TV xem êm, Mini PC không hú quạt",
        detail:
          "Trên app Jellyfin của Android TV / Apple TV, chọn trình phát hỗ trợ giải mã gốc H.265/HEVC và phụ đề rời .srt (ExoPlayer hoặc Swiftfin/Infuse). Khi đạt Direct Play, Mini PC N100 chỉ việc đẩy file qua LAN, CPU tụt xuống dưới 3% và chạy mát rượi cả tối.",
      },
      {
        title: "Bước 3: Chuẩn hóa phụ đề tiếng Việt UTF-8",
        detail:
          "Ưu tiên phụ đề đuôi .srt chuẩn UTF-8 thay vì các định dạng ảnh/hiệu ứng nặng để mọi dòng TV hiển thị dấu tiếng Việt sắc nét mà không ép máy chủ phải đốt (burn-in) phụ đề trực tiếp vào khung hình.",
      },
      {
        title: "Bước 4: Chọn phần cứng đáng tiền và né bẫy rớt ổ đĩa",
        detail:
          "Nên đầu tư Mini PC Intel N100 kèm ổ HDD dòng chạy 24/7 (WD Red Plus, Seagate IronWolf) hoặc box ổ cứng vỏ nhôm có quạt tản nhiệt và nguồn phụ riêng. Nên né ổ laptop cũ tháo máy 5–6 năm tuổi hoặc dock USB rẻ tiền không nguồn phụ — rất hay rớt mount giữa đêm khiến Docker báo thư viện trống.",
      },
    ],
    relatedShortSlug: "minipc-n100",
    relatedProductLabel: "Xem danh mục Mini PC & phụ kiện Homelab",
  },
];

export const MOCK_FOOD_ARTICLES: FoodArticle[] = [
  {
    id: "fd-01",
    slug: "bua-com-toi-30-phut-nha-anh-yen",
    title: "Bữa cơm tối 30 phút kiểu Nhật cho ngày đi làm về muộn",
    date: "2026-12-20",
    tag: "Bếp nhà",
    author: "Yến & Anh",
    readingTimeMinutes: 4,
    excerpt:
      "Cách sơ chế sẵn cuối tuần và 3 món canh miso, cá áp chảo, trứng cuộn dashi giữ trọn vị ấm.",
    paragraphs: [
      "Đi làm về tới nhà lúc gần 7 giờ tối là bài toán quen thuộc của vợ chồng trẻ: gọi đồ ngoài mãi vừa tốn vừa ngán, mà bày biện nấu cầu kỳ thì dọn xong đã 9 giờ đêm.",
      "Giải pháp nhà mình giữ đều suốt nửa năm qua là chia việc theo nhịp 2 bước: chiều Chủ nhật dành đúng 45 phút sơ chế rau củ, chia phần thịt cá vào hộp thủy tinh kín nắp, còn tối ngày thường chỉ việc ghép 3 món theo công thức Ichiju-Sansai rút gọn (một canh, một mặn, một món nhẹ).",
      "Món canh miso nấu từ nước dùng dashi gói chỉ mất 6 phút đun sôi thả đậu phụ non và rong biển. Trong lúc đợi nồi canh, chảo gang bên cạnh áp chảo cá hồi hoặc cá thu đã thấm gia vị từ sáng; cuối cùng cuộn nhanh 2 quả trứng dashi là xong mâm cơm nóng hổi.",
      "Toàn bộ định lượng gram nước tương, mirin, thời gian ướp và checklist đi chợ Chủ nhật tụi mình lưu gọn trên sổ công thức Mealie tự host để lúc đứng bếp mở điện thoại là nấu theo từng bước không cần cuộn bài dài.",
    ],
    mealieRecipeUrl: MEALIE_URL,
  },
  {
    id: "fd-02",
    slug: "ban-do-quan-ngon-hai-phong-cuoi-tuan",
    title: "Ghi chép quán ngon Hải Phòng — những chỗ nhà mình quay lại quá 5 lần",
    date: "2026-12-12",
    tag: "La cà quán xá",
    author: "Anh & Yến",
    readingTimeMinutes: 5,
    excerpt:
      "Không quảng cáo, chỉ là danh sách quán ăn sáng, cà phê yên tĩnh và đồ ăn vặt hai vợ chồng tâm đắc.",
    paragraphs: [
      "Ở Hải Phòng mà viết danh sách quán ăn thì rất dễ thành bản đồ đồ ăn đại trà trên mạng xã hội. Góc ghi chép này nhà mình đặt đúng một tiêu chí: phải là quán hai vợ chồng tự bỏ tiền túi quay lại ít nhất 5 lần mà chất lượng không trồi sụt.",
      "Sáng cuối tuần tụi mình ưu tiên những hàng bánh đa cua nước dùng thanh, ít mì chính và ngồi thoáng; sau đó rẽ qua một quán cà phê nhỏ có bàn gỗ rộng để Anh mở máy kiểm tra server còn Yến lên danh sách đồ cần mua cho bếp.",
      "Mỗi lần tìm thêm được quán ruột mới hoặc thấy quán cũ đổi chủ, giảm chất lượng, tụi mình sẽ cập nhật trực tiếp qua trang quản trị PocketBase ở nhà để danh sách này luôn đúng với trải nghiệm hiện tại.",
    ],
  },
];

// -----------------------------------------------------------------------------
// Ham tai du lieu tu PocketBase voi fallback muot ve Mock Data
// -----------------------------------------------------------------------------
const IS_STATIC_EXPORT = process.env.CF_PAGES_EXPORT === "1";

async function fetchCollection<T>(
  collection: string,
  mapItem: (rec: Record<string, unknown>) => T,
  fallback: T[]
): Promise<T[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const fetchOpts: RequestInit & { next?: { revalidate: number } } =
      IS_STATIC_EXPORT
        ? { signal: controller.signal }
        : { next: { revalidate: 300 }, signal: controller.signal };
    const res = await fetch(
      `${PB_INTERNAL_URL}/api/collections/${collection}/records?filter=(published=true)&sort=sort_order,-created&perPage=200`,
      fetchOpts
    );
    if (!res.ok) return fallback;
    const data = (await res.json()) as { items?: Record<string, unknown>[] };
    if (!data.items || data.items.length === 0) return fallback;
    return data.items.map(mapItem);
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

export async function getAffiliateProducts(): Promise<AffiliateProduct[]> {
  return fetchCollection(
    "affiliate_products",
    (r) => ({
      id: String(r.id),
      name: String(r.name || ""),
      category: (r.category as AffiliateCategory) || "yen-gia-dung",
      priceLabel: String(r.price_label || ""),
      shortReview: String(r.short_review || ""),
      shopeeUrl: String(r.shopee_url || "#"),
      shortSlug: r.short_slug ? String(r.short_slug).trim().toLowerCase() : undefined,
      badge: r.badge ? String(r.badge) : undefined,
      thumbnailUrl: getPocketBaseFileUrl(
        "affiliate_products",
        String(r.id),
        r.thumbnail ? String(r.thumbnail) : undefined,
        "640x480"
      ),
    }),
    MOCK_AFFILIATE_PRODUCTS
  );
}

export async function getSocialChannels(): Promise<SocialChannel[]> {
  return fetchCollection(
    "social_channels",
    (r) => ({
      id: String(r.id),
      brand: String(r.brand || ""),
      platform: (r.platform as SocialChannel["platform"]) || "TikTok",
      handle: String(r.handle || ""),
      description: String(r.description || ""),
      url: String(r.url || "#"),
    }),
    MOCK_SOCIAL_CHANNELS
  );
}

export async function getSoftwareReferrals(): Promise<SoftwareReferral[]> {
  return fetchCollection(
    "software_referrals",
    (r) => ({
      id: String(r.id),
      name: String(r.name || ""),
      category: (r.category as SoftwareReferral["category"]) || "Self-Host",
      perk: String(r.perk || ""),
      whyWeUseIt: String(r.why_we_use_it || ""),
      referralUrl: String(r.referral_url || "#"),
      shortSlug: r.short_slug ? String(r.short_slug).trim().toLowerCase() : undefined,
    }),
    MOCK_SOFTWARE_REFS
  );
}

const VALID_SHORT_SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/;

export async function getShortLinks(): Promise<ShortLink[]> {
  const [dedicated, products, softwares] = await Promise.all([
    fetchCollection<ShortLink>(
      "short_links",
      (r) => ({
        slug: String(r.slug || "").trim().toLowerCase(),
        targetUrl: String(r.target_url || "/do-dung").trim(),
        label: String(r.label || r.slug || "HYTANO Link"),
        category: (r.category as ShortLink["category"]) || "other",
      }),
      MOCK_SHORT_LINKS
    ),
    getAffiliateProducts(),
    getSoftwareReferrals(),
  ]);

  const bySlug = new Map<string, ShortLink>();

  for (const item of dedicated) {
    if (VALID_SHORT_SLUG.test(item.slug) && item.targetUrl) {
      bySlug.set(item.slug, item);
    }
  }

  for (const p of products) {
    if (p.shortSlug && VALID_SHORT_SLUG.test(p.shortSlug) && !bySlug.has(p.shortSlug)) {
      bySlug.set(p.shortSlug, {
        slug: p.shortSlug,
        targetUrl: p.shopeeUrl,
        label: p.name,
        category: "shopee-aff",
      });
    }
  }

  for (const sw of softwares) {
    if (sw.shortSlug && VALID_SHORT_SLUG.test(sw.shortSlug) && !bySlug.has(sw.shortSlug)) {
      bySlug.set(sw.shortSlug, {
        slug: sw.shortSlug,
        targetUrl: sw.referralUrl,
        label: sw.name,
        category: "software-ref",
      });
    }
  }

  return Array.from(bySlug.values()).sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function getShortLinkBySlug(
  slug: string
): Promise<ShortLink | null> {
  const links = await getShortLinks();
  return links.find((item) => item.slug === slug) ?? null;
}

function estimateReadingMinutes(text: string): number {
  const words = text.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 220));
}

export async function getFoodArticles(): Promise<FoodArticle[]> {
  return fetchCollection(
    "food_articles",
    (r) => {
      const rawContent = r.content ? String(r.content) : "";
      const excerpt = String(r.excerpt || "");
      return {
        id: String(r.id),
        slug: String(r.slug || r.id),
        title: String(r.title || ""),
        date: String(r.published_date || ""),
        tag: String(r.tag || "Bếp nhà"),
        excerpt,
        author: "Anh & Yến",
        readingTimeMinutes: estimateReadingMinutes(rawContent || excerpt),
        paragraphs: rawContent ? [] : [excerpt],
        htmlContent: rawContent || undefined,
        coverUrl: getPocketBaseFileUrl(
          "food_articles",
          String(r.id),
          r.cover ? String(r.cover) : undefined,
          "1200x675"
        ),
        mealieRecipeUrl: r.mealie_recipe_url
          ? String(r.mealie_recipe_url)
          : undefined,
      };
    },
    MOCK_FOOD_ARTICLES
  );
}

export async function getLabGuides(): Promise<LabGuide[]> {
  return fetchCollection(
    "lab_guides",
    (r) => {
      const tools = Array.isArray(r.tools_needed)
        ? r.tools_needed.map(String)
        : typeof r.tools_needed === "string" && r.tools_needed.trim()
          ? r.tools_needed
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
          : [];
      const steps: LabStep[] = Array.isArray(r.steps_json)
        ? (r.steps_json as LabStep[])
        : [];
      return {
        id: String(r.id),
        slug: String(r.slug || r.id),
        title: String(r.title || ""),
        category:
          (r.category as LabGuide["category"]) || "DIY Gia Đình",
        difficulty:
          (r.difficulty as LabGuide["difficulty"]) || "Dễ (30 phút)",
        estimatedSavings: r.estimated_savings
          ? String(r.estimated_savings)
          : undefined,
        date: String(r.published_date || ""),
        summary: String(r.summary || ""),
        toolsNeeded: tools,
        steps,
        relatedShortSlug: r.related_short_slug
          ? String(r.related_short_slug).trim().toLowerCase()
          : undefined,
        relatedProductLabel: r.related_product_label
          ? String(r.related_product_label)
          : undefined,
      };
    },
    MOCK_LAB_GUIDES
  );
}

export async function getLabGuideBySlug(
  slug: string
): Promise<LabGuide | null> {
  const guides = await getLabGuides();
  return guides.find((item) => item.slug === slug) ?? null;
}

export async function getFoodArticleBySlug(
  slug: string
): Promise<FoodArticle | null> {
  const articles = await getFoodArticles();
  return articles.find((item) => item.slug === slug) ?? null;
}
