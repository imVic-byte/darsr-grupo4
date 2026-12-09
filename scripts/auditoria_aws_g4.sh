#!/usr/bin/env bash
# ==============================================================================
# Wrapper Bash de Verificación Activa (Compliance-as-Code) y Defensa en Vivo
# Empresa INKA — Grupo 4 (Victor Durán · Cristopher Latapiat)
# ==============================================================================
set -euo pipefail

TARGET_URL="${1:-https://inka-g4.imvic.cl}"
TARGET_HOST="$(echo "$TARGET_URL" | sed -E 's#https?://([^/]+).*#\1#')"
AWS_REGION="${AWS_DEFAULT_REGION:-us-east-1}"

echo "=================================================================="
echo " LIVE AUDIT CHALLENGE — EMPRESA INKA GRUPO 4"
echo " Target: $TARGET_URL ($TARGET_HOST) | Región: $AWS_REGION"
echo "=================================================================="

echo "[1/4] Verificando identidad AWS STS y CloudTrail..."
aws sts get-caller-identity --region "$AWS_REGION"
aws cloudtrail get-trail-status --name trail-inka-g4 --region "$AWS_REGION" --query "{IsLogging:IsLogging,LatestDeliveryTime:LatestDeliveryTime}"

echo "[2/4] Verificando cabeceras HTTPS/TLS y denegación de rutas sensibles con Curl..."
curl -sSI "$TARGET_URL/index.php" | head -n 15
echo " -> /backup/config.php.bak : HTTP $(curl -s -o /dev/null -w '%{http_code}' "$TARGET_URL/backup/config.php.bak")"
echo " -> /config.php            : HTTP $(curl -s -o /dev/null -w '%{http_code}' "$TARGET_URL/config.php")"
echo " -> /admin.php (anónimo)   : HTTP $(curl -s -o /dev/null -w '%{http_code}' "$TARGET_URL/admin.php")"
echo " -> POST sin CSRF          : HTTP $(curl -s -o /dev/null -w '%{http_code}' -X POST -d 'producto_id=1' "$TARGET_URL/index.php")"

if command -v nmap >/dev/null 2>&1; then
    echo "[3/4] Escaneando puertos expuestos con Nmap (80, 443, 22, 3306)..."
    nmap -Pn -p 80,443,22,3306 "$TARGET_HOST"
fi

echo "[4/4] Ejecutando motor completo Compliance-as-Code (16 pruebas -> JSON)..."
python3 "$(dirname "$0")/auditoria_aws_g4.py" --target "$TARGET_URL" --region "$AWS_REGION"
