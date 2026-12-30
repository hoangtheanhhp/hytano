#!/usr/bin/env node
/**
 * Cross-platform Cloudflare Pages Static Export build script:
 * 1. Sinh web/public/_redirects cho /go/[slug]
 * 2. Chay `next build` voi CF_PAGES_EXPORT=1 -> xuat thu muc tinh web/out/
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIR = path.resolve(__dirname, "..");

function run(cmd, args, extraEnv = {}) {
  const env = { ...process.env, ...extraEnv };
  delete env.NODE_ENV;
  const res = spawnSync(cmd, args, {
    cwd: WEB_DIR,
    env,
    stdio: "inherit",
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

run(process.execPath, [path.join(__dirname, "generate-redirects.mjs")]);

const nextBin = path.join(
  WEB_DIR,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "next.cmd" : "next"
);

run(nextBin, ["build"], { CF_PAGES_EXPORT: "1" });
