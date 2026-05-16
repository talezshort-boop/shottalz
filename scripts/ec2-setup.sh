#!/bin/bash
# Run this ONCE on a fresh Ubuntu 22.04 EC2 instance
# Usage: bash ec2-setup.sh

set -e

echo "=== ShortTalez Backend EC2 Setup ==="

# 1. Update system
sudo apt-get update -y
sudo apt-get upgrade -y

# 2. Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

echo "Node: $(node -v)"
echo "npm:  $(npm -v)"

# 3. Install PM2 globally
sudo npm install -g pm2

# 4. Install git
sudo apt-get install -y git

# 5. Create app directory
sudo mkdir -p /var/www/shorttalez
sudo chown ubuntu:ubuntu /var/www/shorttalez

echo ""
echo "=== Setup complete ==="
echo "Next steps:"
echo "  1. cd /var/www/shorttalez"
echo "  2. git clone <your-github-repo-url> ."
echo "  3. npm install --production"
echo "  4. nano .env   (paste your env values)"
echo "  5. pm2 start ecosystem.config.js"
echo "  6. pm2 save && pm2 startup"
