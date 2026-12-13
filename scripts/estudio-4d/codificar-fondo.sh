#!/usr/bin/env bash
# Codifica una toma de fondo de la landing (13-dic-2026) desde sus cuadros:
#   escritorio  1920×1080, sin audio, crf 28 (~5,6 MB; a 24 pesaba el doble sin diferencia visible)
#   teléfono    recorte vertical 9:16 del centro-derecha, 720×1280, crf 26
#   póster      el último cuadro en webp (la foto con «reducir movimiento»)
# Uso: ./codificar-fondo.sh <carpeta de cuadros> <nombre de salida en public/4d> [corrimiento del recorte 0..1, 0.62 por omisión; 0.5 = centro]
set -euo pipefail
dir=$1; nombre=$2; corrido=${3:-0.62}; pub=../../public/4d
ffmpeg -v error -y -framerate 30 -i "$dir/%04d.png" -vf "scale=1920:1080:flags=lanczos" \
  -an -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart "$pub/$nombre.mp4"
# Vertical: del cuadro de 16:9 se toma una franja de alto completo y ancho 9/16,
# corrida a la derecha (ahí queda el edificio cuando la cámara cierra).
ffmpeg -v error -y -framerate 30 -i "$dir/%04d.png" -vf "crop=ih*9/16:ih:(iw-ih*9/16)*$corrido:0,scale=720:1280:flags=lanczos" \
  -an -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart "$pub/$nombre-movil.mp4"
ultimo=$(ls "$dir" | sort | tail -1)
ffmpeg -v error -y -i "$dir/$ultimo" -vf "scale=1920:-2:flags=lanczos" -c:v libwebp -quality 82 "$pub/$nombre-final.webp"
ls -la "$pub/$nombre"*
