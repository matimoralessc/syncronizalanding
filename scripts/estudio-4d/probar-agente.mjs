// Prueba de encuadre del agente en el héroe: lo pone en un punto del terreno
// (con la altura que da la grilla de navegación del visor), le da un gesto y
// saca una foto desde una cámara dada. Uso:
//   node probar-agente.mjs x z  azimut elevación radio  [gesto] [salida.png]
import * as E from './estudio.mjs';
import { orbita } from './tomas.mjs';

const [, , xs = '-6', zs = '24', az = '30', el = '8', R = '7', gesto = 'saludar', salida = 'cap/agente.png'] = process.argv;
const { page } = await E.conectar();
await E.instrumentar(page);
console.log('entorno:', await E.entorno(page, true));
if (process.env.TODO) console.log('todo:', await E.presentarTodo(page));
const cdp = await E.modoCine(page, { ancho: 1280, alto: 720 });
const x = +xs, z = +zs;
const suelo = await page.evaluate(async ({ x, z }) => {
  const r = await window.s4dAgenteEstudio.ruta({ x, y: 60, z }, { x, y: 60, z });
  return r?.[0]?.y ?? null;
}, { x, z });
const y = suelo ?? 0;
console.log('suelo', suelo);
await page.evaluate(async ({ x, y, z, gesto }) => {
  const a = window.s4dAgenteEstudio;
  await a.poner(x, y, z, 0);
  a.gesto(gesto, 'curva');
  for (let i = 0; i < 40; i++) a.avanzar(1 / 30);
}, { x, y, z, gesto });
const mira = [x, y + 1.1, z];
const pos = orbita(+az, +el, +R, mira);
// Que mire a la cámara.
await page.evaluate(({ x, z, pos }) => {
  const a = window.s4dAgenteEstudio;
  return a.poner(x, undefined ?? 0, z, Math.atan2(pos[0] - x, pos[2] - z));
}, { x, z, pos }).catch(() => {});
await page.evaluate(async ({ x, y, z, pos, gesto }) => {
  const a = window.s4dAgenteEstudio;
  await a.poner(x, y, z, Math.atan2(pos[0] - x, pos[2] - z));
  a.gesto(gesto, 'curva');
  for (let i = 0; i < 40; i++) a.avanzar(1 / 30);
}, { x, y, z, pos, gesto });
await E.camara(page, pos, mira);
await E.esperarQuieto(page, { quieto: 150 });
await import('node:fs').then((fs) => fs.mkdirSync('cap', { recursive: true }));
await E.cuadro(page, salida);
await E.salirModoCine(page, cdp);
console.log('listo', salida, { x, y, z, pos });
process.exit(0);
