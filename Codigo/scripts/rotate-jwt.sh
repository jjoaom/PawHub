#!/bin/bash
set -euo pipefail

ENV_PROD="$(dirname "$0")/../backend/.env.prod"
COMPOSE_FILE="$(dirname "$0")/docker-compose.prod.yml"

if [ ! -f "$ENV_PROD" ]; then
  echo "[ERRO] Arquivo nao encontrado: $ENV_PROD"
  exit 1
fi

# Gera nova chave (48 bytes → 64 chars base64url, sem padding)
NEW_SECRET=$(openssl rand -base64 48 | tr -d '\n' | tr '+/=' '-_')
echo "[INFO] Nova chave gerada"

# Lê chave atual (se existir)
CURRENT_SECRET=$(grep -E '^JWT_SECRET=' "$ENV_PROD" | cut -d'=' -f2- || true)

# Remove linhas JWT_SECRET_PREVIOUS existentes
sed -i '/^JWT_SECRET_PREVIOUS=/d' "$ENV_PROD"

# Move chave atual → previous (se existir)
if [ -n "$CURRENT_SECRET" ]; then
  {
    echo ""
    echo "# Rotated on $(date '+%Y-%m-%d %H:%M:%S')"
    echo "JWT_SECRET_PREVIOUS=${CURRENT_SECRET}"
  } >> "$ENV_PROD"
  echo "[INFO] Chave anterior preservada como JWT_SECRET_PREVIOUS"
fi

# Atualiza ou adiciona JWT_SECRET
if grep -q '^JWT_SECRET=' "$ENV_PROD"; then
  sed -i "s|^JWT_SECRET=.*|JWT_SECRET=${NEW_SECRET}|" "$ENV_PROD"
else
  echo "JWT_SECRET=${NEW_SECRET}" >> "$ENV_PROD"
fi
echo "[OK] JWT_SECRET atualizado"

# Rolling restart do backend (sem recriar mysql nem frontend)
echo "[INFO] Reiniciando backend..."
docker compose -f "$COMPOSE_FILE" up -d --no-deps --force-recreate backend
echo "[OK] Backend reiniciado com nova chave"