#!/usr/bin/env bash
# =============================================================================
# HYTANO — Khoi tao Cloudflare Pages Project, Custom Domain & SSL Full (Strict)
# Doc token tu ~/.config/hytano/cloudflare.env va goi Cloudflare API v4.
#
# Cach chay:
#   chmod +x infra/scripts/setup-cloudflare-pages.sh
#   ./infra/scripts/setup-cloudflare-pages.sh
#
# Tuy chon moi truong:
#   PAGES_PROJECT=hytano-web     # Ten project tren Cloudflare Pages
#   ATTACH_DOMAIN=true           # Gan custom domain hytano.com + CNAME @ + SSL strict
# =============================================================================
set -euo pipefail

CF_ENV_FILE="${CF_ENV_FILE:-${HOME}/.config/hytano/cloudflare.env}"
if [ -f "${CF_ENV_FILE}" ]; then
  set -a
  # shellcheck disable=SC1090
  source "${CF_ENV_FILE}"
  set +a
fi

: "${CLOUDFLARE_API_TOKEN:?Thieu CLOUDFLARE_API_TOKEN (tao tai Cloudflare Profile -> API Tokens, dai ~40 ky tu)}"
: "${CLOUDFLARE_ACCOUNT_ID:?Thieu CLOUDFLARE_ACCOUNT_ID (32 ky tu hex)}"

ZONE_NAME="${CLOUDFLARE_ZONE_NAME:-hytano.com}"
PAGES_PROJECT="${PAGES_PROJECT:-hytano-web}"
ATTACH_DOMAIN="${ATTACH_DOMAIN:-true}"
API_BASE="https://api.cloudflare.com/client/v4"

cf_api() {
  local method="$1"
  local path="$2"
  local data="${3:-}"
  if [ -n "${data}" ]; then
    curl -sS -X "${method}" "${API_BASE}${path}" \
      -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
      -H "Content-Type: application/json" \
      --data "${data}"
  else
    curl -sS -X "${method}" "${API_BASE}${path}" \
      -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
      -H "Content-Type: application/json"
  fi
}

echo "[1/5] Kiem tra Cloudflare API Token..."
verify_res="$(cf_api GET "/user/tokens/verify")"
if [ "$(echo "${verify_res}" | jq -r '.success')" != "true" ]; then
  echo "LOI: CLOUDFLARE_API_TOKEN khong hop le (luu y: day la API Token ~40 ky tu trong My Profile -> API Tokens, KHONG phai Tunnel Token)."
  echo "${verify_res}" | jq -c '.errors'
  exit 1
fi
echo "  -> Token hop le ($(echo "${verify_res}" | jq -r '.result.status'))."

echo "[2/5] Kiem tra / Tao Cloudflare Pages project '${PAGES_PROJECT}'..."
proj_res="$(cf_api GET "/accounts/${CLOUDFLARE_ACCOUNT_ID}/pages/projects/${PAGES_PROJECT}")"
if [ "$(echo "${proj_res}" | jq -r '.success')" = "true" ]; then
  pages_subdomain="$(echo "${proj_res}" | jq -r '.result.subdomain')"
  echo "  -> Project '${PAGES_PROJECT}' da ton tai (${pages_subdomain})."
else
  create_payload="$(jq -n --arg name "${PAGES_PROJECT}" '{name: $name, production_branch: "main"}')"
  create_res="$(cf_api POST "/accounts/${CLOUDFLARE_ACCOUNT_ID}/pages/projects" "${create_payload}")"
  if [ "$(echo "${create_res}" | jq -r '.success')" != "true" ]; then
    echo "LOI tao Cloudflare Pages project:"
    echo "${create_res}" | jq -c '.errors'
    exit 1
  fi
  pages_subdomain="$(echo "${create_res}" | jq -r '.result.subdomain')"
  echo "  -> Da tao moi '${PAGES_PROJECT}' (${pages_subdomain})."
fi

if [ "${ATTACH_DOMAIN}" = "true" ]; then
  echo "[3/5] Lay Zone ID cho '${ZONE_NAME}' & bat SSL Full (Strict)..."
  zone_res="$(cf_api GET "/zones?name=${ZONE_NAME}")"
  zone_id="$(echo "${zone_res}" | jq -r '.result[0].id // empty')"
  if [ -z "${zone_id}" ]; then
    echo "LOI: Khong tim thay zone '${ZONE_NAME}' trong tai khoan nay."
    exit 1
  fi

  ssl_res="$(cf_api PATCH "/zones/${zone_id}/settings/ssl" '{"value":"strict"}')"
  if [ "$(echo "${ssl_res}" | jq -r '.success')" = "true" ]; then
    echo "  -> SSL/TLS cua '${ZONE_NAME}' da dat: $(echo "${ssl_res}" | jq -r '.result.value')."
  else
    echo "CANH BAO khong dat duoc SSL strict (kiem tra quyen Zone Settings:Edit):"
    echo "${ssl_res}" | jq -c '.errors'
  fi

  echo "[4/5] Gan Custom Domain '${ZONE_NAME}' vao Pages project '${PAGES_PROJECT}'..."
  dom_payload="$(jq -n --arg name "${ZONE_NAME}" '{name: $name}')"
  dom_res="$(cf_api POST "/accounts/${CLOUDFLARE_ACCOUNT_ID}/pages/projects/${PAGES_PROJECT}/domains" "${dom_payload}")"
  if [ "$(echo "${dom_res}" | jq -r '.success')" = "true" ]; then
    echo "  -> Da gan domain '${ZONE_NAME}' vao '${PAGES_PROJECT}'."
  else
    err_code="$(echo "${dom_res}" | jq -r '.errors[0].code // empty')"
    if [ "${err_code}" = "8000018" ] || echo "${dom_res}" | grep -qi "already"; then
      echo "  -> Custom domain '${ZONE_NAME}' da duoc gan truoc do."
    else
      echo "CANH BAO gan custom domain:"
      echo "${dom_res}" | jq -c '.errors'
    fi
  fi

  echo "[5/5] Kiem tra ban ghi DNS goc '${ZONE_NAME}' -> '${pages_subdomain}'..."
  dns_res="$(cf_api GET "/zones/${zone_id}/dns_records?name=${ZONE_NAME}")"
  existing_count="$(echo "${dns_res}" | jq -r '.result | length')"
  if [ "${existing_count}" -gt 0 ]; then
    echo "  -> Da co ${existing_count} ban ghi cho '${ZONE_NAME}':"
    echo "${dns_res}" | jq -r '.result[] | "     - \(.type) \(.name) -> \(.content) (proxied=\(.proxied))"'
  else
    cname_payload="$(jq -n \
      --arg name "${ZONE_NAME}" \
      --arg content "${pages_subdomain}" \
      '{type: "CNAME", name: $name, content: $content, ttl: 1, proxied: true}')"
    cname_res="$(cf_api POST "/zones/${zone_id}/dns_records" "${cname_payload}")"
    if [ "$(echo "${cname_res}" | jq -r '.success')" = "true" ]; then
      echo "  -> Da tao CNAME ${ZONE_NAME} -> ${pages_subdomain} (proxied=true)."
    else
      echo "LOI tao ban ghi DNS:"
      echo "${cname_res}" | jq -c '.errors'
      exit 1
    fi
  fi
fi

echo ""
echo "=== HOAN TAT CLOUDFLARE ==="
echo "Project Pages: ${PAGES_PROJECT} (${pages_subdomain})"
echo "Workflow GitHub Actions se tu dong deploy khi ban push len nhanh main:"
echo "  Repo: https://github.com/hoangtheanhhp/hytano"
echo "Nho them 2 Secrets trong GitHub Repo -> Settings -> Secrets and variables -> Actions (hoac Environment 'production'):"
echo "  - CLOUDFLARE_API_TOKEN"
echo "  - CLOUDFLARE_ACCOUNT_ID = ${CLOUDFLARE_ACCOUNT_ID}"
