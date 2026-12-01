// Rinde 4 cuadros SEGUIDOS de una toma a tamaño real, para ver si lo que se
// anima con el reloj (agua, nubes, árboles) salta entre cuadro y cuadro.
// Uso: node probar-seguidos.mjs <toma> <t> [ancho] [alto]
import * as E from './estudio.mjs';
import { TOMAS } from './tomas.mjs';
import fs from 'node:fs';
const [, , nombre = 'heroe_agente', ts = '0.7', ancho = '1280', alto = '720'] = process.argv;
const toma = TOMAS[nombre];
const { page } = await E.conectar();
await E.instrumentar(page);
if (toma.entorno) await E.entorno(page, true);
const cdp = await E.modoCine(page, { ancho: +ancho, alto: +alto, fondo: toma.entorno ? null : '#000000' });
await toma.preparar?.(page);
fs.mkdirSync('cap', { recursive: true });
for (let k = 0; k < 4; k++) {
  const t = +ts + k / (toma.cuadros - 1);
  const { pos, mira, dia, desfase } = toma.en(t);
  if (dia !== undefined) await E.fijarDia(page, dia);
  await E.camara(page, pos, mira, desfase);
  const t0 = Date.now();
  await E.esperarQuieto(page, { quieto: 120 });
  await E.cuadro(page, `cap/seguido-${k}.png`);
  console.log('cuadro', k, Date.now() - t0, 'ms');
}
await E.salirModoCine(page, cdp);
process.exit(0);
