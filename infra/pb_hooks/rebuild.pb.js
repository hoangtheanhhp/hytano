/// <reference path="../pb_data/types.d.ts" />
/**
 * PocketBase JS Hook: Tu dong kich hoat GitHub Actions rebuild Cloudflare Pages
 * khi Anh/Yen them, sua hoac xoa ban ghi tren 4 bang noi dung chinh.
 *
 * Cach bat tren Mini PC:
 * 1. Copy file nay vao ./infra/data/pocketbase/pb_hooks/rebuild.pb.js
 * 2. Them 2 bien moi truong vao service pocketbase trong infra/docker-compose.yml:
 *    - GH_REBUILD_REPO: "owner/repo-name"
 *    - GH_REBUILD_TOKEN: "${GH_REBUILD_TOKEN}" (Fine-grained PAT quyen repository_dispatch)
 * 3. Restart PocketBase: docker compose restart pocketbase
 */

const WATCHED_COLLECTIONS = [
  "affiliate_products",
  "social_channels",
  "software_referrals",
  "food_articles",
  "short_links",
  "lab_guides",
];

function triggerCloudflarePagesRebuild(action, collectionName, recordId) {
  const repo = $os.getenv("GH_REBUILD_REPO");
  const token = $os.getenv("GH_REBUILD_TOKEN");
  if (!repo || !token) {
    return;
  }

  try {
    const res = $http.send({
      url: `https://api.github.com/repos/${repo}/dispatches`,
      method: "POST",
      headers: {
        "Accept": "application/vnd.github+json",
        "Authorization": `Bearer ${token}`,
        "User-Agent": "hytano-pocketbase-hook",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({
        event_type: "pocketbase-content-updated",
        client_payload: {
          action: action,
          collection: collectionName,
          record_id: recordId,
          triggered_at: new Date().toISOString(),
        },
      }),
      timeout: 10,
    });

    if (res.statusCode >= 400) {
      console.error(
        `[rebuild-hook] GitHub dispatch failed (${res.statusCode}): ${res.raw}`
      );
    }
  } catch (err) {
    console.error(`[rebuild-hook] Error triggering rebuild: ${err}`);
  }
}

onRecordAfterCreateSuccess((e) => {
  if (WATCHED_COLLECTIONS.includes(e.collection.name)) {
    triggerCloudflarePagesRebuild("create", e.collection.name, e.record.id);
  }
  e.next();
});

onRecordAfterUpdateSuccess((e) => {
  if (WATCHED_COLLECTIONS.includes(e.collection.name)) {
    triggerCloudflarePagesRebuild("update", e.collection.name, e.record.id);
  }
  e.next();
});

onRecordAfterDeleteSuccess((e) => {
  if (WATCHED_COLLECTIONS.includes(e.collection.name)) {
    triggerCloudflarePagesRebuild("delete", e.collection.name, e.record.id);
  }
  e.next();
});
