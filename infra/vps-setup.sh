#!/bin/bash
# Piyoway VPS Initial Setup Script
# Run ONCE as root on fresh Ubuntu 22.04 VPS (167.71.230.193)
# Usage: bash vps-setup.sh

set -e

echo "==> [$(date)] Starting VPS setup for piyoway.com"

# ── 1. System update ─────────────────────────────────────────────────────────
echo "==> Updating system packages..."
apt-get update -q
apt-get upgrade -y -q

# ── 2. Swap (critical — only 957MB RAM) ──────────────────────────────────────
echo "==> Creating 2GB swap file..."
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo "vm.swappiness=10" >> /etc/sysctl.conf
  sysctl -p
  echo "==> Swap created"
else
  echo "==> Swap already exists, skipping"
fi

# ── 3. Install Docker ─────────────────────────────────────────────────────────
echo "==> Installing Docker..."
if ! command -v docker &>/dev/null; then
  curl -fsSL https://get.docker.com | sh
  systemctl enable --now docker
  echo "==> Docker installed"
else
  echo "==> Docker already installed"
fi

# ── 4. Install Nginx + Certbot ───────────────────────────────────────────────
echo "==> Installing Nginx and Certbot..."
apt-get install -y nginx certbot python3-certbot-nginx
systemctl enable nginx
echo "==> Nginx installed"

# ── 5. UFW Firewall ──────────────────────────────────────────────────────────
echo "==> Configuring UFW firewall..."
ufw --force reset
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'HTTP'
ufw allow 443/tcp comment 'HTTPS'
ufw --force enable
echo "==> UFW configured"

# ── 6. Create deploy user ────────────────────────────────────────────────────
echo "==> Creating deploy user..."
if ! id "deploy" &>/dev/null; then
  useradd -m -s /bin/bash deploy
  usermod -aG docker deploy
  # Copy SSH authorized_keys from root
  mkdir -p /home/deploy/.ssh
  if [ -f /root/.ssh/authorized_keys ]; then
    cp /root/.ssh/authorized_keys /home/deploy/.ssh/
  fi
  chown -R deploy:deploy /home/deploy/.ssh
  chmod 700 /home/deploy/.ssh
  chmod 600 /home/deploy/.ssh/authorized_keys 2>/dev/null || true
  echo "==> deploy user created"
else
  echo "==> deploy user already exists"
fi

# ── 7. Clone repo ────────────────────────────────────────────────────────────
echo "==> Cloning Piyoway repo..."
if [ ! -d /home/deploy/app ]; then
  su - deploy -c "git clone https://github.com/Gmora-CodeTheFuture/Piyoway.git /home/deploy/app"
  su - deploy -c "cd /home/deploy/app && git checkout dev"
  echo "==> Repo cloned"
else
  echo "==> Repo already exists, pulling latest dev..."
  su - deploy -c "cd /home/deploy/app && git fetch origin dev && git reset --hard origin/dev"
fi

# ── 8. Create log directory for fail2ban ─────────────────────────────────────
mkdir -p /var/log/piyoway
chown deploy:deploy /var/log/piyoway

# ── 9. Install Node.js (for prisma migrate if needed outside Docker) ─────────
echo "==> Installing Node.js 20..."
if ! command -v node &>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi

# ── 10. Configure Nginx site ─────────────────────────────────────────────────
echo "==> Configuring Nginx for piyoway.com..."
cp /home/deploy/app/infra/nginx/piyoway.conf /etc/nginx/sites-available/piyoway
ln -sf /etc/nginx/sites-available/piyoway /etc/nginx/sites-enabled/piyoway
# Remove default site
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
echo "==> Nginx configured"

echo ""
echo "============================================================"
echo " VPS setup complete!"
echo "============================================================"
echo ""
echo " NEXT STEPS:"
echo " 1. Create /home/deploy/app/apps/api/.env.production"
echo " 2. Create /home/deploy/app/apps/web/.env.production"
echo " 3. Create /home/deploy/app/infra/.env.prod (DB credentials)"
echo " 4. Run: bash /home/deploy/app/infra/first-deploy.sh"
echo " 5. Run SSL: certbot --nginx -d piyoway.com -d www.piyoway.com"
echo ""
