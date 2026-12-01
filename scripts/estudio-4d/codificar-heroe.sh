#!/usr/bin/env bash
# Codifica el héroe con el agente (heroe_agente / heroe_agente_vertical) para el
# scroll de la landing, saca las portadas y los datos del HUD.
#
#   ./codificar-heroe.sh            # las dos (si están los cuadros)
#
# Escritorio a 1920 con GOP 8 (cualquier posición se encuentra rápido); teléfono a
# 720 con GOP 4. Con el entorno hay mucho más detalle que con el fondo
# negro de octubre: calidad 29 (11 MB el de escritorio); con 32 el hormigón
# quedaba borroso y sin textura. Las portadas: el primer cuadro (lo que
# se ve antes de tocar nada) y el último (movimiento reducido).
set -euo pipefail
cd "$(dirname "$0")"
PUB=../../public/4d
H=cuadros/heroe_agente-2560
V=cuadros/heroe_agente_vertical-1080

# SOLO=h o SOLO=v codifica una sola.
SOLO=${SOLO:-}
if [ -d "$H" ] && [ "$SOLO" != v ]; then
  ffmpeg -v error -y -framerate 30 -i "$H/%04d.png" -vf "scale=1920:1080:flags=lanczos" \
    -an -c:v libx264 -preset slow -crf 29 -pix_fmt yuv420p -g 8 -keyint_min 8 \
    -sc_threshold 0 -movflags +faststart "$PUB/heroe-1080.mp4"
  ultimo=$(ls "$H" | tail -1)
  ffmpeg -v error -y -i "$H/0000.png" -vf "scale=1920:1080:flags=lanczos" -quality 82 "$PUB/heroe-poster.webp"
  ffmpeg -v error -y -i "$H/$ultimo" -vf "scale=1920:1080:flags=lanczos" -quality 82 "$PUB/heroe-final.webp"
  node generar-datos-heroe.mjs ../../src/landing/heroe-datos.json heroe_agente
fi

if [ -d "$V" ] && [ "$SOLO" != h ]; then
  ffmpeg -v error -y -framerate 30 -i "$V/%04d.png" -vf "scale=720:1280:flags=lanczos" \
    -an -c:v libx264 -preset slow -crf 29 -pix_fmt yuv420p -g 4 -keyint_min 4 \
    -sc_threshold 0 -movflags +faststart "$PUB/heroe-movil.mp4"
  ultimo=$(ls "$V" | tail -1)
  ffmpeg -v error -y -i "$V/0000.png" -vf "scale=720:1280:flags=lanczos" -quality 82 "$PUB/heroe-poster-movil.webp"
  ffmpeg -v error -y -i "$V/$ultimo" -vf "scale=720:1280:flags=lanczos" -quality 82 "$PUB/heroe-final-movil.webp"
fi
ls -la "$PUB"/heroe-*
