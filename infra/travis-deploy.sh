#!/usr/bin/env bash
# Travis CI → VPS deploy script
# Runs on the Travis CI build machine; SSHes into VPS and executes deploy.sh
# Required env vars (set as Travis CI secrets, never hardcoded):
#   VPS_HOST     — VPS IP or hostname
#   VPS_USER     — SSH user on VPS (e.g. deploy)
#   VPS_SSH_KEY  — Private SSH key (contents, not path)

set -e

if [[ -z "$VPS_HOST" || -z "$VPS_USER" || -z "$VPS_SSH_KEY" ]]; then
  echo "ERROR: VPS_HOST, VPS_USER and VPS_SSH_KEY must be set as Travis CI env vars."
  exit 1
fi

# Write private key to temp file
KEY_FILE=$(mktemp)
echo "$VPS_SSH_KEY" > "$KEY_FILE"
chmod 600 "$KEY_FILE"

echo "==> Deploying to ${VPS_USER}@${VPS_HOST}..."

ssh -i "$KEY_FILE" \
  -o StrictHostKeyChecking=no \
  -o ConnectTimeout=30 \
  "${VPS_USER}@${VPS_HOST}" \
  "bash /home/deploy/app/infra/deploy.sh"

EXIT_CODE=$?
rm -f "$KEY_FILE"

if [[ $EXIT_CODE -eq 0 ]]; then
  echo "==> Deploy to piyoway.com succeeded!"
else
  echo "==> Deploy FAILED — check VPS logs"
  exit $EXIT_CODE
fi
