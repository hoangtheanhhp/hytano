/** @type {import('next').NextConfig} */
const isCloudflarePagesExport = process.env.CF_PAGES_EXPORT === "1";
const isDockerStandalone = process.env.DOCKER_BUILD === "1";

const nextConfig = {
  // Phuong an A (Cloudflare Pages): CF_PAGES_EXPORT=1 -> tinh 100% ra thu muc web/out/
  // Chay Docker LAN / Mini PC: DOCKER_BUILD=1 -> standalone server nhe (~150MB)
  ...(isCloudflarePagesExport
    ? { output: "export" }
    : isDockerStandalone
      ? { output: "standalone" }
      : {}),
  images: {
    // Toi uu cho Cloudflare Pages & Static Export (khong phu thuoc Node sharp)
    unoptimized: true,
  },
};

export default nextConfig;
