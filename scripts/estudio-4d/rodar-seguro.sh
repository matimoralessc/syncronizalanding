#!/usr/bin/env bash
# Graba una toma con reintentos: con la calidad completa la pestaña del visor a
# veces se queda sin memoria y se cae. Si rodar.mjs falla, recarga la obra en el
# navegador del estudio (la sesión queda en el perfil), espera los modelos y
# retoma desde el último cuadro en disco (SEGUIR=1).
#   ./rodar-seguro.sh <toma> <ancho> <alto> <salida.mp4> [intentos]
set -uo pipefail
cd "$(dirname "$0")"
toma=$1; ancho=$2; alto=$3; salida=$4; intentos=${5:-6}
esperar_obra() {
  for _ in $(seq 1 60); do
    listo=$(node -e "
      import('./estudio.mjs').then(async (E) => {
        const { page } = await E.conectar();
        const r = await page.evaluate(() => !!window.s4dAgenteEstudio && window.ctx && [...window.ctx.fragments.list.keys()].length >= 9 && !!document.getElementById('gantt-slider')).catch(() => false);
        console.log(r ? 'si' : 'no'); process.exit(0);
      }).catch(() => { console.log('no'); process.exit(0); });" 2>/dev/null | tail -1)
    [ "$listo" = "si" ] && return 0
    sleep 10
  done
  return 1
}
for i in $(seq 1 "$intentos"); do
  if SEGUIR=$([ "$i" -gt 1 ] || [ -n "${SEGUIR:-}" ] && echo 1) node rodar.mjs "$toma" "$ancho" "$alto" 1 "$salida"; then
    echo "LISTO $toma"; exit 0
  fi
  echo "intento $i falló: recargo la obra"
  node -e "import('./estudio.mjs').then(async (E) => { const { page } = await E.conectar(); await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); process.exit(0); })" || true
  sleep 15
  if ! esperar_obra; then
    # Si el visor ya no puede ni preparar el 3D (WebGL perdido), se reinicia el
    # navegador del estudio entero; la sesión sigue en el perfil.
    echo "reinicio el navegador del estudio"
    pid=$(pgrep -f "^node abrir.mjs"); [ -n "$pid" ] && kill "$pid"; sleep 5
    CHROME=${CHROME:-} nohup node abrir.mjs >/dev/null 2>&1 &
    sleep 20
    esperar_obra || { echo "la obra no volvió a cargar"; exit 1; }
  fi
  # Se encienden de nuevo el entorno y lo de presentar al retomar (rodar.mjs lo hace en preparar).
done
echo "FALLÓ $toma tras $intentos intentos"; exit 1
