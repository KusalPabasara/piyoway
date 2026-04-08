#!/usr/bin/env bash
# Travis CI automated setup script — activates repo and sets env vars via API
# Usage: ./infra/travis-setup.sh
#
# Prerequisites (manual, one-time):
#   1. GitHub org admin must approve Travis CI at:
#      https://github.com/organizations/<ORG_NAME>/settings/oauth_application_policy
#      Then: Travis CI → Settings → Sync account
#   2. You need your Travis CI API token from:
#      https://app.travis-ci.com/account/preferences  (bottom: "API authentication")

set -e

# ── Config ──────────────────────────────────────────────────────────────────
TRAVIS_API="https://api.travis-ci.com"
TRAVIS_API_VERSION="3"

# Prompt for required values
read -rp "Travis CI API token: " TRAVIS_TOKEN
read -rp "GitHub org name (e.g. my-org): " GITHUB_ORG
read -rp "Repo name (e.g. Piyoway): " REPO_NAME

REPO_SLUG="${GITHUB_ORG}%2F${REPO_NAME}"

echo ""
echo "Now enter the environment variable values to set on Travis CI."
echo "Press ENTER to skip optional ones."
echo ""

read -rsp "JWT_ACCESS_SECRET (required, 32+ chars): " JWT_ACCESS_SECRET; echo
read -rsp "JWT_REFRESH_SECRET (required, 32+ chars): " JWT_REFRESH_SECRET; echo
read -rp  "CLOUDINARY_CLOUD_NAME: " CLOUDINARY_CLOUD_NAME
read -rsp "CLOUDINARY_API_KEY: " CLOUDINARY_API_KEY; echo
read -rsp "CLOUDINARY_API_SECRET: " CLOUDINARY_API_SECRET; echo
read -rp  "GEMINI_API_KEY (optional): " GEMINI_API_KEY
read -rp  "GROQ_API_KEY (optional): " GROQ_API_KEY
read -rp  "WEATHERAPI_KEY (optional): " WEATHERAPI_KEY

# ── Helper ───────────────────────────────────────────────────────────────────
travis_headers() {
  echo -H "Travis-API-Version: ${TRAVIS_API_VERSION}" \
       -H "Authorization: token ${TRAVIS_TOKEN}" \
       -H "Content-Type: application/json"
}

set_env_var() {
  local name="$1"
  local value="$2"
  local public="${3:-false}"

  if [[ -z "$value" ]]; then
    echo "  Skipping $name (empty)"
    return
  fi

  HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
    -X POST "${TRAVIS_API}/repo/${REPO_SLUG}/env_vars" \
    $(travis_headers) \
    -d "{\"env_var.name\": \"${name}\", \"env_var.value\": \"${value}\", \"env_var.public\": ${public}}")

  if [[ "$HTTP_STATUS" == "201" ]]; then
    echo "  [OK] $name"
  else
    echo "  [FAIL] $name — HTTP $HTTP_STATUS"
  fi
}

# ── Step 1: Sync Travis CI with GitHub ──────────────────────────────────────
echo ""
echo ">> Syncing Travis CI with GitHub..."
curl -s -X POST "${TRAVIS_API}/user/sync" \
  $(travis_headers) > /dev/null
sleep 5  # allow sync to complete

# ── Step 2: Activate the repository ─────────────────────────────────────────
echo ">> Activating repo ${GITHUB_ORG}/${REPO_NAME}..."
HTTP_STATUS=$(curl -s -o /tmp/travis_activate.json -w "%{http_code}" \
  -X POST "${TRAVIS_API}/repo/${REPO_SLUG}/activate" \
  $(travis_headers))

if [[ "$HTTP_STATUS" == "200" ]]; then
  echo "  [OK] Repo activated"
elif [[ "$HTTP_STATUS" == "409" ]]; then
  echo "  [INFO] Repo already active"
else
  echo "  [FAIL] HTTP $HTTP_STATUS — response:"
  cat /tmp/travis_activate.json
  echo ""
  echo "If you see 'not found', the GitHub org admin hasn't approved Travis CI yet."
  echo "Ask them to visit: https://github.com/organizations/${GITHUB_ORG}/settings/oauth_application_policy"
  exit 1
fi

# ── Step 3: Set environment variables ───────────────────────────────────────
echo ""
echo ">> Setting environment variables..."
set_env_var "JWT_ACCESS_SECRET"       "$JWT_ACCESS_SECRET"       false
set_env_var "JWT_REFRESH_SECRET"      "$JWT_REFRESH_SECRET"      false
set_env_var "CLOUDINARY_CLOUD_NAME"   "$CLOUDINARY_CLOUD_NAME"   true
set_env_var "CLOUDINARY_API_KEY"      "$CLOUDINARY_API_KEY"      false
set_env_var "CLOUDINARY_API_SECRET"   "$CLOUDINARY_API_SECRET"   false
set_env_var "GEMINI_API_KEY"          "$GEMINI_API_KEY"           false
set_env_var "GROQ_API_KEY"            "$GROQ_API_KEY"             false
set_env_var "WEATHERAPI_KEY"          "$WEATHERAPI_KEY"           false

# ── Done ─────────────────────────────────────────────────────────────────────
echo ""
echo "================================================================"
echo " Travis CI setup complete!"
echo " View your repo at: https://app.travis-ci.com/github/${GITHUB_ORG}/${REPO_NAME}"
echo ""
echo " Next: push .travis.yml to trigger the first build:"
echo "   git add .travis.yml"
echo "   git commit -m 'ci: add Travis CI pipeline'"
echo "   git push"
echo "================================================================"
