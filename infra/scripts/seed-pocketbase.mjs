#!/usr/bin/env node
/**
 * Script seed du lieu mau 1-click vao PocketBase (khong can thu vien ngoai, chay bang Node 20+).
 *
 * Cach chay:
 *   PB_URL=http://192.168.1.21:3115 \
 *   PB_ADMIN_EMAIL=admin@hytano.com \
 *   PB_ADMIN_PASSWORD='your-password' \
 *   node infra/scripts/seed-pocketbase.mjs
 *
 * Luu y: Import file infra/pb_schema.json tren PocketBase Admin truoc khi chay script nay.
 */

const PB_URL = (process.env.PB_URL || "http://127.0.0.1:3115").replace(/\/$/, "");
const ADMIN_EMAIL = process.env.PB_ADMIN_EMAIL || "";
const ADMIN_PASSWORD = process.env.PB_ADMIN_PASSWORD || "";
const MEALIE_PUBLIC_URL = (
  process.env.MEALIE_PUBLIC_URL || "https://bep.hytano.com"
).replace(/\/$/, "");

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error(
    "Thieu bien moi truong PB_ADMIN_EMAIL hoac PB_ADMIN_PASSWORD.\n" +
      "Vi du: PB_URL=http://192.168.1.21:3115 PB_ADMIN_EMAIL=... PB_ADMIN_PASSWORD=... node infra/scripts/seed-pocketbase.mjs"
  );
  process.exit(1);
}

async function pbRequest(path, { method = "GET", token, body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = token;
  const res = await fetch(`${PB_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`PocketBase ${method} ${path} -> ${res.status}: ${text}`);
  }
  return json;
}

async function authenticate() {
  // PocketBase v0.23+ dung _superusers; fallback ve /api/admins cho ban cu hon
  try {
    const data = await pbRequest("/api/collections/_superusers/auth-with-password", {
      method: "POST",
      body: { identity: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    return data.token;
  } catch {
    const data = await pbRequest("/api/admins/auth-with-password", {
      method: "POST",
      body: { identity: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    return data.token;
  }
}

const SEED_DATA = {
  affiliate_products: {
    uniqueField: "short_slug",
    records: [
      {
        name: "Máy lọc nước âm tủ Karofi KAQ-U50K",
        category: "anh-diy-tech",
        price_label: "~2.500.000đ",
        short_review:
          "Tự lắp dưới chậu rửa trong 30 phút, tiết kiệm vài trăm nghìn tiền công thợ, đóng cánh tủ gọn đẹp.",
        shopee_url: "https://shopee.vn",
        short_slug: "karofi-u50k",
        badge: "Anh tự lắp",
        sort_order: 1,
        published: true,
      },
      {
        name: "Kệ gia vị thép sơn tĩnh điện tối giản kiểu Nhật",
        category: "yen-gia-dung",
        price_label: "~285.000đ",
        short_review:
          "Yến dùng 6 tháng trong bếp không gỉ sét, gom gọn chai lọ nên mặt đá bếp thoáng hẳn.",
        shopee_url: "https://shopee.vn",
        short_slug: "ke-gia-vi-nhat",
        badge: "Yến khuyên dùng",
        sort_order: 2,
        published: true,
      },
      {
        name: "Bộ tiểu thuyết gốc & Sách Shadowing tiếng Nhật",
        category: "phim-nhat-sach",
        price_label: "~145.000đ",
        short_review:
          "Tài liệu đồng hành cùng series luyện nói và phân tích thoại J-Drama trên Sau 9 Giờ Nhật.",
        shopee_url: "https://shopee.vn",
        short_slug: "sach-shadowing",
        badge: "Sau 9 Giờ Nhật",
        sort_order: 3,
        published: true,
      },
      {
        name: "Mini PC N100 chạy Proxmox & Home Assistant 24/7",
        category: "anh-diy-tech",
        price_label: "~3.200.000đ",
        short_review:
          "Ăn điện dưới 10W, chạy êm ru cả PocketBase, Mealie, Umami và Immich lưu ảnh gia đình.",
        shopee_url: "https://shopee.vn",
        short_slug: "minipc-n100",
        badge: "Homelab 24/7",
        sort_order: 4,
        published: true,
      },
      {
        name: "Hộp thủy tinh chia đồ sơ chế tủ lạnh nắp gioăng kín",
        category: "yen-gia-dung",
        price_label: "~195.000đ",
        short_review:
          "Sơ chế rau thịt cuối tuần để tủ lạnh không ám mùi, cho thẳng vào lò vi sóng hoặc nồi chiên.",
        shopee_url: "https://shopee.vn",
        short_slug: "hop-thuy-tinh",
        badge: "Yến dùng mỗi ngày",
        sort_order: 5,
        published: true,
      },
      {
        name: "Sốt chấm mè rang & nước dùng Dashi nội địa Nhật",
        category: "phim-nhat-sach",
        price_label: "~110.000đ",
        short_review:
          "Món gia vị xuất hiện liên tục trong các tập phim ẩm thực đêm khuya, nấu canh miso rất nhanh.",
        shopee_url: "https://shopee.vn",
        short_slug: "sot-me-dashi",
        badge: "Soi đồ trong phim",
        sort_order: 6,
        published: true,
      },
    ],
  },
  social_channels: {
    uniqueField: "handle",
    records: [
      {
        brand: "HYTANO • Thế Anh IT",
        platform: "YouTube",
        handle: "@hytanolab",
        description:
          "DIY đồ gia đình, độ Mini PC, Proxmox, Home Assistant và giải mã đồ nội địa Trung.",
        url: "https://youtube.com",
        sort_order: 1,
        published: true,
      },
      {
        brand: "Yến Mua Đồ",
        platform: "TikTok",
        handle: "@yenmuado",
        description:
          "Review thực tế đồ gia dụng, bếp núc & sắp xếp nhà cửa — đáng tiền khen, phí tiền chê.",
        url: "https://tiktok.com",
        sort_order: 2,
        published: true,
      },
      {
        brand: "Sau 9 Giờ Nhật",
        platform: "Facebook Page",
        handle: "@sau9gionhat",
        description:
          "Chuyện phim J-Drama đêm khuya, diễn viên Nhật và luyện Shadowing tiếng Nhật.",
        url: "https://facebook.com",
        sort_order: 3,
        published: true,
      },
      {
        brand: "Trong Hẻm Dorama",
        platform: "Facebook Group",
        handle: "trong-hem-dorama",
        description:
          "Cộng đồng fan cứng thảo luận phim Nhật và chia sẻ bản thoại song ngữ.",
        url: "https://facebook.com",
        sort_order: 4,
        published: true,
      },
      {
        brand: "Gia đình Anh Yến",
        platform: "Instagram",
        handle: "@hytano.home",
        description:
          "Nhật ký ảnh đời thường, góc bếp cuối tuần và những dự án tự làm trong nhà.",
        url: "https://instagram.com",
        sort_order: 5,
        published: true,
      },
    ],
  },
  software_referrals: {
    uniqueField: "short_slug",
    records: [
      {
        name: "Cloudflare Pages & Zero Trust Tunnel",
        category: "Self-Host",
        perk: "Miễn phí cho dự án cá nhân",
        why_we_use_it:
          "Trái tim kết nối frontend với Mini PC ở nhà mà không cần mở port router.",
        referral_url: "https://cloudflare.com",
        short_slug: "cloudflare",
        sort_order: 1,
        published: true,
      },
      {
        name: "Vultr / Hetzner VPS",
        category: "Cloud / VPS",
        perk: "Tặng credit dùng thử qua link giới thiệu",
        why_we_use_it:
          "Dùng làm node dự phòng và chạy dịch vụ nhẹ bên ngoài homelab.",
        referral_url: "https://hetzner.com",
        short_slug: "hetzner",
        sort_order: 2,
        published: true,
      },
      {
        name: "CapCut Pro & Công cụ AI Content",
        category: "AI & Content",
        perk: "Ưu đãi gói sáng tạo",
        why_we_use_it:
          "Quy trình dựng video dọc 9:16 theo lô đa nền tảng của hai vợ chồng.",
        referral_url: "https://capcut.com",
        short_slug: "capcut",
        sort_order: 3,
        published: true,
      },
    ],
  },
  short_links: {
    uniqueField: "slug",
    records: [
      {
        slug: "bep-nha",
        target_url: MEALIE_PUBLIC_URL,
        label: "Sổ tay công thức Bếp Nhà Anh & Yến (Mealie)",
        category: "community",
        sort_order: 1,
        published: true,
      },
      {
        slug: "group-dorama",
        target_url: "https://facebook.com",
        label: "Group Trong Hẻm Dorama",
        category: "community",
        sort_order: 2,
        published: true,
      },
    ],
  },
  food_articles: {
    uniqueField: "slug",
    records: [
      {
        slug: "bua-com-toi-30-phut-nha-anh-yen",
        title: "Bữa cơm tối 30 phút kiểu Nhật cho ngày đi làm về muộn",
        published_date: "2026-12-20",
        tag: "Bếp nhà",
        excerpt:
          "Cách sơ chế sẵn cuối tuần và 3 món canh miso, cá áp chảo, trứng cuộn dashi giữ trọn vị ấm.",
        content:
          "<p>Đi làm về tới nhà lúc gần 7 giờ tối là bài toán quen thuộc của vợ chồng trẻ: gọi đồ ngoài mãi vừa tốn vừa ngán, mà bày biện nấu cầu kỳ thì dọn xong đã 9 giờ đêm.</p><p>Giải pháp nhà mình là chiều Chủ nhật dành 45 phút sơ chế sẵn rau thịt vào hộp thủy tinh kín nắp, tối ngày thường ghép nhanh 3 món theo công thức Ichiju-Sansai rút gọn.</p>",
        mealie_recipe_url: MEALIE_PUBLIC_URL,
        published: true,
      },
      {
        slug: "ban-do-quan-ngon-hai-phong-cuoi-tuan",
        title: "Ghi chép quán ngon Hải Phòng — những chỗ nhà mình quay lại quá 5 lần",
        published_date: "2026-12-12",
        tag: "La cà quán xá",
        excerpt:
          "Không quảng cáo, chỉ là danh sách quán ăn sáng, cà phê yên tĩnh và đồ ăn vặt hai vợ chồng tâm đắc.",
        content:
          "<p>Góc ghi chép này đặt đúng một tiêu chí: chỉ lưu những quán hai vợ chồng tự bỏ tiền túi quay lại ít nhất 5 lần mà chất lượng không trồi sụt.</p>",
        published: true,
      },
    ],
  },
  lab_guides: {
    uniqueField: "slug",
    records: [
      {
        slug: "tu-lap-may-loc-nuoc-karofi-u50k",
        title: "Tự lắp máy lọc nước âm tủ Karofi KAQ-U50K trong 30 phút",
        category: "DIY Gia Đình",
        difficulty: "Dễ (30 phút)",
        estimated_savings: "Tiết kiệm ~300.000đ – 500.000đ tiền công thợ",
        published_date: "2026-12-22",
        summary:
          "Quy trình 4 bước từ khóa van nước, quấn băng tan, đi 4 đường dây cắm nhanh không rò nước đến xả màng lọc đúng kỹ thuật cho nhà mới.",
        tools_needed:
          "Mỏ lết 17–22mm\nCuộn băng tan PTFE\nDao rọc giấy cắt ống thẳng\nKhăn lau gầm tủ bếp",
        steps_json: [
          {
            title: "Bước 1: Khóa van nước tổng & bóc nilon lõi lọc",
            detail:
              "Khóa chặt van cấp nước dưới bồn rửa và kiểm tra bóc sạch lớp nilon bọc các lõi lọc thô 1–2–3.",
          },
          {
            title: "Bước 2: Quấn băng tan lắp chia nước & cố định vòi",
            detail:
              "Quấn 5–7 vòng băng tan vào bộ chia chữ T, vặn chặt và cố định vòi tinh khiết lên mặt chậu.",
          },
          {
            title: "Bước 3: Đi 4 đường dây cắm nhanh",
            detail:
              "Đấu đúng tem hãng (nước cấp, lên vòi, bình áp, nước thải).",
            warning:
              "Ấn sâu kịch tay ~1.5 cm, giật nhẹ không tuột rồi gài chốt khóa xanh để tránh bung dây ngập tủ bếp.",
          },
          {
            title: "Bước 4: Mở van thử rò & xả 1–2 tiếng đầu",
            detail:
              "Mở van kiểm tra từng khớp nối và xả bỏ nước 1–2 tiếng đầu trước khi dùng.",
          },
        ],
        related_short_slug: "karofi-u50k",
        related_product_label: "Xem máy Karofi KAQ-U50K trên Shopee",
        sort_order: 1,
        published: true,
      },
      {
        slug: "mini-pc-n100-proxmox-cloudflare-tunnel",
        title:
          "Dựng Homelab Mini PC N100 chạy PocketBase, Mealie & Umami qua Cloudflare Tunnel",
        category: "Self-Host / Proxmox",
        difficulty: "Trung bình (1 giờ)",
        estimated_savings: "Tiết kiệm ~300.000đ/tháng phí VPS & SaaS",
        published_date: "2026-12-26",
        summary:
          "Cấu trúc thực tế đang vận hành backend cho hytano.com trên Mini PC N100 ăn điện dưới 10W: không mở port router, cô lập database và bảo vệ trang quản trị bằng Cloudflare Access OTP.",
        tools_needed:
          "Mini PC Intel N100 (RAM tối thiểu 8GB, SSD 256GB)\nDocker & Docker Compose v2 (trên Ubuntu Server hoặc LXC Proxmox)\nTài khoản Cloudflare miễn phí đã trỏ DNS domain",
        steps_json: [
          {
            title: "Bước 1: Chuẩn bị biến môi trường & sinh khóa bảo mật",
            detail:
              "Sao chép mẫu biến môi trường trong thư mục infra/ và sinh khóa ngẫu nhiên chuẩn độ dài cho PocketBase và Umami.",
            codeTitle: "infra/.env setup",
            codeLang: "bash",
            code: "cd infra\ncp env.example .env\nopenssl rand -hex 16\nopenssl rand -hex 24",
          },
          {
            title: "Bước 2: Kiểm toán bảo mật Compose trước khi chạy",
            detail:
              "Kiểm tra cú pháp bằng docker compose config --no-interpolate và chạy docker compose up -d.",
            codeTitle: "Kiểm tra & khởi chạy stack",
            codeLang: "bash",
            code: "docker compose config --no-interpolate > /dev/null\ndocker compose up -d\ndocker compose ps",
          },
          {
            title: "Bước 3: Định tuyến 3 subdomain qua Cloudflare Tunnel",
            detail:
              "Tạo 3 Public Hostnames trỏ vào mạng Docker nội bộ (api -> http://pocketbase:8090, bep -> http://mealie:9000, stats -> http://umami:3000).",
            warning:
              "Bật Cloudflare Access Email OTP chặn đường dẫn /_/* trên api và khóa dashboard stats (chỉ bypass /script.js và /api/send).",
          },
          {
            title: "Bước 4: Import 6 bảng dữ liệu & bật backup hàng đêm",
            detail:
              "Import infra/pb_schema.json vào PocketBase Admin và đặt cronjob chạy infra/scripts/backup-minipc.sh mỗi 3h sáng.",
            codeTitle: "Crontab backup tự động 3h sáng",
            codeLang: "bash",
            code: "0 3 * * * /opt/hytano/infra/scripts/backup-minipc.sh >> /var/log/hytano-backup.log 2>&1",
          },
        ],
        related_short_slug: "minipc-n100",
        related_product_label: "Xem Mini PC N100 tham khảo",
        sort_order: 2,
        published: true,
      },
      {
        slug: "jellyfin-arr-suite-rap-phim-tai-gia-mini-pc-n100",
        title:
          "Từ bỏ cảnh đóng tiền 4 gói xem phim mỗi tháng — Tự dựng rạp phim tại gia trên Mini PC N100 với Jellyfin & *Arr Suite",
        category: "Self-Host / Proxmox",
        difficulty: "Dễ (30 phút)",
        estimated_savings: "Tiết kiệm ~400.000đ – 600.000đ/tháng phí thuê bao",
        published_date: "2026-12-28",
        summary:
          "Vì sao nhà Anh & Yến bỏ bớt các gói xem phim lặt vặt để chuyển sang kho media mã nguồn mở chạy 24/7 trên Mini PC N100, giải thích vai trò từng app trong *Arr Suite kiểu kể cho vợ nghe và tính thẳng chi phí điện/ổ cứng.",
        tools_needed:
          "Mini PC Intel N100 (RAM 16GB, SSD NVMe)\nỔ cứng HDD 4TB chuyên chạy 24/7 (dòng NAS/Surveillance)\nSmart TV hoặc điện thoại cài app Jellyfin miễn phí",
        steps_json: [
          {
            title: "Bước 1: Hiểu đúng bức tranh 5 mảnh ghép trong *Arr Suite",
            detail:
              "Jellyfin làm màn chiếu thay Netflix; Jellyseerr làm menu bấm Request cho gia đình; Sonarr & Radarr sắp xếp phim bộ/phim lẻ; Prowlarr đồng bộ cấu hình nguồn; Bazarr tự động đồng bộ phụ đề tiếng Việt/song ngữ Nhật – Việt.",
          },
          {
            title: "Bước 2: Soi kỹ bài toán chi phí — Đáng tiền khen, phí tiền chê",
            detail:
              "Mini PC N100 ăn dưới 10W (~20.000 – 30.000đ tiền điện/tháng), phần mềm mã nguồn mở miễn phí trọn đời, không giới hạn thiết bị trong Wi-Fi nhà.",
            warning:
              "Cần 1 buổi tối cuối tuần đầu tiên để dựng chuẩn và tự lo ổ cứng nếu sưu tầm 4K HDR; nếu chỉ xem lẻ vài bộ hot trên 1 app thì thuê sẵn sẽ nhàn hơn.",
          },
          {
            title: "Bước 3: Chốt kiến trúc trước khi bấm lệnh dựng Docker",
            detail:
              "Khóa các trang quản trị kỹ thuật ở 127.0.0.1/VPN nội bộ, chỉ mở Jellyfin (:8096) và Jellyseerr (:5055) ra mạng LAN cho gia đình dùng.",
          },
        ],
        related_short_slug: "minipc-n100",
        related_product_label: "Xem cấu hình Mini PC N100 chạy 24/7",
        sort_order: 3,
        published: true,
      },
      {
        slug: "docker-compose-jellyfin-arr-suite-tranh-loi-nhan-doi-o-cung",
        title:
          "Dựng trọn bộ Jellyfin + *Arr Suite bằng Docker Compose trong 30 phút (và lỗi chí mạng khiến 90% người mới bị nhân đôi ổ cứng)",
        category: "Self-Host / Proxmox",
        difficulty: "Trung bình (1 giờ)",
        estimated_savings: "Tiết kiệm 50% dung lượng HDD & giữ tuổi thọ ổ đĩa",
        published_date: "2026-12-28",
        summary:
          "Hướng dẫn cấu trúc thư mục 1 gốc /data duy nhất theo chuẩn TRaSH Guides để bật Hardlinks tức thì, kèm file docker-compose.yml đã pin phiên bản, bật Intel QuickSync trên N100 và giới hạn RAM an toàn.",
        tools_needed:
          "Máy chủ Mini PC N100 đã cài Docker & Docker Compose v2\nỔ cứng gắn cố định tại /mnt/media-hdd\nKiểm tra GID nhóm render bằng: getent group render",
        steps_json: [
          {
            title: "Bước 1: Tạo cấu trúc thư mục 1 gốc /data duy nhất (Sống còn)",
            detail:
              "Gom downloads và media chung một gốc /mnt/media-hdd/data rồi mount duy nhất /mnt/media-hdd/data:/data để bật Hardlinks tức thì.",
            warning:
              "Tuyệt đối không chia 3 volume rời (/downloads, /movies, /tv) kẻo bị copy nhân đôi dung lượng ổ cứng.",
            codeTitle: "Khởi tạo cây thư mục chuẩn Hardlinks",
            codeLang: "bash",
            code: "sudo mkdir -p /mnt/media-hdd/data/{downloads/{movies,tv},media/{movies,tv}}\nsudo chown -R 1000:1000 /mnt/media-hdd/data",
          },
          {
            title: "Bước 2: Dựng stack bằng docker-compose.yml đã pin phiên bản",
            detail:
              "Khóa phiên bản Jellyfin, Jellyseerr, Prowlarr, Sonarr, Radarr, Bazarr, gắn /dev/dri cho Intel QuickSync và giới hạn RAM từng service.",
          },
          {
            title: "Bước 3: Bật Intel QuickSync (QSV) trên Jellyfin",
            detail:
              "Mở Jellyfin → Dashboard → Playback → Transcoding → chọn Intel QuickSync (QSV) và bật giải mã H.264 / HEVC / AV1.",
          },
          {
            title: "Bước 4: Nối dây nội bộ & bật Use Hardlinks instead of Copy",
            detail:
              "Nối Prowlarr vào http://sonarr:8989 và http://radarr:7878, bật Hardlinks, trỏ Root Folder về /data/media/tv & /data/media/movies, sau đó nối Bazarr và Jellyseerr.",
          },
        ],
        related_short_slug: "minipc-n100",
        related_product_label: "Xem Mini PC N100 chạy mượt Intel QuickSync",
        sort_order: 4,
        published: true,
      },
      {
        slug: "kinh-nghiem-3-thang-jellyfin-tailscale-khong-dung-cloudflare-tunnel",
        title:
          "Sau 3 tháng dùng rạp phim tự host tại nhà — Đừng đẩy Jellyfin qua Cloudflare Tunnel, cách xem từ xa mượt và phần cứng đáng nâng cấp",
        category: "Self-Host / Proxmox",
        difficulty: "Dễ (30 phút)",
        estimated_savings: "Tránh khóa tài khoản Cloudflare & giữ CPU dưới 3%",
        published_date: "2026-12-28",
        summary:
          "4 kinh nghiệm xương máu sau 3 tháng vận hành Jellyfin + *Arr Suite thực tế cho gia đình: tách Jellyseerr qua Cloudflare Tunnel và stream Jellyfin qua Tailscale, tối ưu Direct Play cho TV phòng khách và chọn ổ cứng chạy 24/7.",
        tools_needed:
          "Tài khoản Tailscale miễn phí (tối đa 100 thiết bị)\nApp Jellyfin / Swiftfin / Infuse trên TV & điện thoại\nỔ cứng dòng NAS/Surveillance hoặc box nhôm có nguồn rời",
        steps_json: [
          {
            title: "Bước 1: Tách luồng mạng — Stream Jellyfin qua Tailscale thay vì Cloudflare Tunnel",
            detail:
              "Chỉ đưa Jellyseerr qua Cloudflare Tunnel kèm OTP; cài Tailscale lên Mini PC và điện thoại để xem phim từ xa qua VPN WireGuard ngang hàng không cần mở port router.",
            warning:
              "Không đẩy luồng video 4K của Jellyfin qua Cloudflare Tunnel miễn phí để tránh bóp băng thông hoặc khóa tài khoản Cloudflare.",
            codeTitle: "Cài đặt Tailscale trên Mini PC",
            codeLang: "bash",
            code: "curl -fsSL https://tailscale.com/install.sh | sh\nsudo tailscale up",
          },
          {
            title: "Bước 2: Tối ưu Direct Play cho TV phòng khách",
            detail:
              "Bật trình phát hỗ trợ giải mã gốc H.265/HEVC và phụ đề rời .srt (ExoPlayer / Swiftfin / Infuse) để giữ CPU Mini PC N100 dưới 3%.",
          },
          {
            title: "Bước 3: Chuẩn hóa phụ đề tiếng Việt UTF-8",
            detail:
              "Ưu tiên phụ đề .srt UTF-8 để hiển thị dấu sắc nét trên mọi dòng TV mà không ép máy chủ burn-in phụ đề.",
          },
          {
            title: "Bước 4: Chọn phần cứng đáng tiền & né bẫy rớt ổ đĩa",
            detail:
              "Chọn Mini PC N100 + HDD chạy 24/7 (WD Red Plus / Seagate IronWolf) hoặc box nhôm có quạt và nguồn phụ; tránh tận dụng ổ laptop cũ 5–6 năm hoặc dock USB không nguồn rời.",
          },
        ],
        related_short_slug: "minipc-n100",
        related_product_label: "Xem danh mục Mini PC & phụ kiện Homelab",
        sort_order: 5,
        published: true,
      },
    ],
  },
};

async function main() {
  console.log(`[seed] Dang ket noi toi ${PB_URL} ...`);
  const token = await authenticate();

  for (const [collection, cfg] of Object.entries(SEED_DATA)) {
    const existing = await pbRequest(
      `/api/collections/${collection}/records?perPage=200`,
      { token }
    );
    const existingKeys = new Set(
      (existing.items || []).map((item) => String(item[cfg.uniqueField] || ""))
    );

    let created = 0;
    let skipped = 0;

    for (const rec of cfg.records) {
      const key = String(rec[cfg.uniqueField] || "");
      if (key && existingKeys.has(key)) {
        skipped++;
        continue;
      }
      await pbRequest(`/api/collections/${collection}/records`, {
        method: "POST",
        token,
        body: rec,
      });
      created++;
    }

    console.log(
      `[seed] ${collection}: +${created} moi, bo qua ${skipped} da co.`
    );
  }

  console.log("[seed] Hoan tat nap du lieu mau vao PocketBase!");
}

main().catch((err) => {
  console.error("[seed] Loi:", err.message);
  process.exit(1);
});
