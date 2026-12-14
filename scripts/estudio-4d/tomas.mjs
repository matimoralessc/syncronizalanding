// Las tomas, como funciones del tiempo t ∈ [0, 1] → { pos, mira, dia }.
//
// Las coordenadas salen de medir el edificio de Panorámica en el propio visor:
// caja de lo hormigonado x −54..−11, y 0..25, z −6..97 (una tira de 44 × 103 m
// y 25 m de alto). El hormigonado va del día 67 al 218 del programa, y entre el
// 100 y el 215 aparecen ~25 elementos por día casi parejo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Remedido el 9-nov-2026 con los modelos actuales (Calculo Rev0002): x −42..14,
// y −1..24, z −97..14. El de octubre (otros modelos) era [−32.5, 10, 45.7].
export const CENTRO = [-14, 10, -41.5];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
// Ease in-out con inercia: arranca y frena como una grúa, no como un ascensor.
export const suave = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const tramo = (t, a, b) => clamp((t - a) / (b - a));

export function orbita(az, el, R, mira) {
  const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
  return [mira[0] + R * Math.cos(e) * Math.sin(a), mira[1] + R * Math.sin(e), mira[2] + R * Math.cos(e) * Math.cos(a)];
}

// ── Fecha por avance visible, no por calendario ─────────────────────────────
// Si la fecha avanza pareja, el primer tercio de la toma es terreno vacío (del
// día 55 al 100 aparecen 23 elementos) y el edificio sale casi entero de golpe.
// Se invierte la curva de "elementos visibles por día": cada cuadro suma la
// misma cantidad de obra. Un 20 % de calendario puro se mezcla para que el
// tiempo se sienta pasar también en los tramos tranquilos.
const aqui = path.dirname(fileURLToPath(import.meta.url));
const tareas = JSON.parse(fs.readFileSync(path.join(aqui, 'datos-tareas.json'), 'utf8'));
export function diaPorAvance(u, desde = 55, hasta = 222, calendario = 0.2) {
  const total = tareas.reduce((a, x) => a + x.n, 0);
  const visibles = (d) => tareas.reduce((a, x) => a + (d >= x.s ? x.n : 0), 0);
  const meta = clamp(u) * total;
  let porConteo = hasta;
  for (let d = desde; d <= hasta; d++) if (visibles(d) >= meta) { porConteo = d; break; }
  const porCalendario = lerp(desde, hasta, clamp(u));
  return Math.round(lerp(porConteo, porCalendario, calendario));
}

// Modelos que en la toma general se ven como líneas y puntos (cañerías): se
// apagan solo durante la toma, igual que con el ojo del panel de modelos.
// Desde nov-2026 también eléctrico y telecomunicaciones (modelos nuevos de Panorámica).
const CANERIAS = ['Alcantarillado', 'AALL Edificio', 'Electrico', 'Telecomunic'];
async function apagarCanerias(page) {
  await page.evaluate((nombres) => {
    for (const m of window.ctx.fragments.list.values()) m.object.visible = !nombres.some((n) => m.modelId.includes(n));
    window.ctx.world.renderer.needsUpdate = true;
  }, CANERIAS);
}
// La hora del sol del menú Aspecto (decimal: 18.25 = 18:15). Mueve el sol y las
// sombras; se fija una vez antes de la toma.
async function horaDelSol(page, h) {
  await page.evaluate(async (h) => {
    const btn = document.getElementById('btn-aspecto');
    btn.click();
    await new Promise((r) => setTimeout(r, 300));
    const r = document.querySelector('#menu-aspecto input[data-hora]');
    if (r) { r.value = String(h); r.dispatchEvent(new Event('input', { bubbles: true })); }
    btn.click();
  }, h);
}
// Lente: el visor usa 60°, que en una toma de lejos deforma (las casas del
// primer plano crecen y el edificio se achica). Un lente largo aplana la
// perspectiva, como la fotografía de arquitectura.
export async function lente(page, fov) {
  await page.evaluate((fov) => {
    const c = window.ctx.world.camera.three;
    c.fov = fov; c.updateProjectionMatrix();
    window.ctx.world.renderer.needsUpdate = true;
  }, fov);
}
// La interfaz como se quiere mostrar: toda la obra en el Gantt (la línea del
// modelo barre la línea de tiempo mientras el edificio sube), las filas de la
// obra gruesa a la vista (sus barras tienen los colores de ciclo del 3D) y la
// leyenda minimizada para que no tape el modelo. Son ajustes de vista: se
// guardan en el perfil del estudio, no tocan datos de la obra.
async function prepararInterfaz(page) {
  await page.evaluate(async (filaObraGruesa) => {
    document.querySelector('[data-horizonte="obra"]')?.click();
    await new Promise((r) => setTimeout(r, 400));
    const chart = document.getElementById('gantt-chart');
    if (chart) chart.scrollTop = filaObraGruesa * 22;
    const leyenda = document.getElementById('ciclos-legend');
    if (leyenda && !leyenda.classList.contains('minimizada')) leyenda.querySelector('.ciclos-legend-titulo')?.click();
  }, FILA_OBRA_GRUESA);
  await page.waitForTimeout(600);
}
// Fila del Gantt donde empieza "OBRA GRUESA EDIFICIO" con el árbol expandido.
// Se ajusta mirando una captura (filas de 22 px, ver gantt.ts ROW_HEIGHT).
export const FILA_OBRA_GRUESA = 53;

async function realista(page) {
  // Con hormigón realista los anclajes del soil nailing (líneas rojas) se ven
  // como un dibujo pegado encima: se apagan durante la toma, como las cañerías.
  // Lo mismo con los ejes del cálculo (líneas rojas con su círculo, «EJE 1»,
  // «EJE A»): el visor los deja siempre a la vista como referencia.
  const ejes = await page.evaluate(async () => {
    let n = 0;
    for (const m of window.ctx.fragments.list.values()) {
      if (/Soil/i.test(m.modelId)) { m.object.visible = false; continue; }
      const cats = (await m.getItemsOfCategories([/^IFCGRID$/, /^IFCBUILDINGELEMENTPROXY$/])) ?? {};
      const ids = [...(cats.IFCGRID ?? [])];
      const prox = cats.IFCBUILDINGELEMENTPROXY ?? [];
      if (prox.length) {
        const datos = (await m.getItemsData(prox, { attributesDefault: false, attributes: ['Name'] })) ?? [];
        prox.forEach((id, i) => { if (/^\s*(EJE|GRID|GRILLA)\b/i.test(String(datos[i]?.Name?.value ?? ''))) ids.push(id); });
      }
      if (ids.length) { await m.setVisible(ids, false); n += ids.length; }
    }
    await window.ctx.fragments.core.update(true);
    window.ctx.world.renderer.needsUpdate = true;
    return n;
  });
  console.log('ejes apagados:', ejes);
  // Calidad completa: todo lo de presentar (entorno detallado, hormigón
  // realista, fierros, agua, nubes, acabado de cine, supermuestreo).
  const { presentarTodo } = await import('./estudio.mjs');
  console.log('todo para presentar:', await presentarTodo(page));
}

export async function encenderTodo(page) {
  await page.evaluate(() => {
    for (const m of window.ctx.fragments.list.values()) m.object.visible = true;
    window.ctx.world.camera.controls.setFocalOffset(0, 0, 0, false);
    window.ctx.world.renderer.needsUpdate = true;
  });
  await lente(page, 60);
}

// ── El héroe con el agente (dic-2026) ───────────────────────────────────────
// Dónde está parado: adentro del cierre de la faena, frente al extremo de la torre,
// con la torre detrás (probado con probar-agente.mjs en el 4D local).
export const AGENTE = { x: -14, z: 15 };
const CERCA = { R: 4.6, el: 9, az: 8 };

// ── Mirador de Tobalaba para la landing (13-dic-2026) ────────────────────────
// Matías: «este es el edificio que quiero»; sin el cierre de faena que cruza la
// calle (el automático del entorno detallado, ~104 × 102 m, más grande que el
// deslinde) y con las fachadas y los andamios que dibujó Pedro. Los 23 tramos
// están guardados como ocultos en la obra: NO se tocan sus datos; se fuerzan a
// la vista sólo en esta pestaña, pisando `visible` de cada objeto (el visor lo
// reescribe en cada cambio de fecha, así que una asignación no basta).
export const MIRADOR = [7.7, 7, -15.6];
async function escenaMirador(page) {
  return page.evaluate(() => {
    const sc = window.ctx.world.scene.three;
    const fijar = (o, v) => { try { Object.defineProperty(o, 'visible', { configurable: true, get: () => v, set: () => {} }); } catch {} };
    const faena = sc.children.find((c) => c.name === 's4d-entorno')?.children.find((c) => c.name === 'faena');
    const cierre = faena?.children.find((c) => c.name === 'faena-cierre');
    if (cierre) fijar(cierre, false);
    // Los anillos de alcance de la grúa (verde y ámbar) son ayudas de planificación, no obra.
    let anillos = 0;
    sc.children.find((c) => c.name === 'faena')?.traverse((o) => { if (o.isMesh && o.geometry?.type === 'RingGeometry') { fijar(o, false); anillos++; } });
    const F = sc.children.find((c) => c.name === 'fachadas');
    for (const t of F?.children ?? []) fijar(t, true);
    window.ctx.world.renderer.needsUpdate = true;
    return { cierre: !!cierre, anillos, tramos: F?.children.length ?? 0 };
  });
}
// La cordillera (panel Gráficos del visor; se guarda en el perfil del estudio,
// no en la obra). Con el lente de 30° y la cámara baja sólo asoman las puntas
// por el borde de arriba y, con el pie perdido en la bruma, se ven como una
// mancha gris colgando del cielo: en esta toma va apagada.
async function cordillera(page, si) {
  return page.evaluate(async (si) => {
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    const btn = document.getElementById('btn-aspecto');
    btn.click(); await espera(300);
    const g = document.querySelector('#menu-aspecto [data-graficos]');
    if (!g) { btn.click(); return 'sin gráficos'; }
    g.click(); await espera(400);
    const op = document.querySelector(`[data-clave="cordillera"][data-i="${si ? 1 : 0}"]`);
    const antes = op?.getAttribute('aria-checked');
    op?.click(); await espera(200);
    document.querySelector('[data-a="cerrar"].gr-btn')?.click();
    return op ? (antes === 'true' ? 'ya estaba' : 'cambiado') : 'sin opción';
  }, si);
}
async function quitarFijados(page) {
  await page.evaluate(() => {
    const sc = window.ctx.world.scene.three;
    const sueltos = [];
    sc.traverse((o) => { if (Object.getOwnPropertyDescriptor(o, 'visible')?.get) sueltos.push(o); });
    for (const o of sueltos) { delete o.visible; o.visible = true; }
  });
}

export const TOMAS = {
  // Fondo del héroe de la landing clara (13-dic-2026, Matías: «el 4D se puede
  // ver impresionante en máximas calidades, armemos videos de fondo»). Video
  // a pantalla completa detrás del título, sin scroll: un dron que se acerca
  // despacio en diagonal mientras Panorámica se levanta, con todo lo de
  // presentar encendido. Sin agua (en esta obra arma una laguna que no existe)
  // ni anclajes, ejes o cañerías.
  fondo_heroe: {
    cuadros: 450,
    entorno: true,
    preparar: async (page) => {
      await apagarCanerias(page);
      await realista(page);
      const { aspecto } = await import('./estudio.mjs');
      await aspecto(page, 'data-realista', true);
      await aspecto(page, 'data-agua', false);
      await lente(page, 32);
      await page.waitForTimeout(5000);
    },
    terminar: encenderTodo,
    en(t) {
      const u = suave(t);
      const mira = [CENTRO[0], lerp(6, 9, u), CENTRO[2]];
      const dia = diaPorAvance(tramo(t, 0.04, 0.92), 60, 218, 0.25);
      return { pos: orbita(lerp(58, 120, u), lerp(10, 15, u), lerp(172, 134, u), mira), mira, dia };
    },
  },
  // El héroe renovado: abre en primer plano con el agente Syncroniza, que
  // saluda sobre el terreno vacío y muestra el 4D en su tablet; la cámara sube
  // y se abre hasta el plano general mientras el edificio se levanta ciclo por
  // ciclo, con el barrio, el sol y la cordillera alrededor (el entorno del
  // visor, no el fondo negro de la versión de octubre).
  heroe_agente: {
    cuadros: 480,
    entorno: true,
    // Hormigón realista (no los colores de ciclo): grano, manchas, marcas del
    // moldaje y el nivel recién hormigonado más oscuro.
    preparar: async (page) => { await apagarCanerias(page); await lente(page, 36); await realista(page); },
    terminar: encenderTodo,
    agente: {
      ...AGENTE,
      // Gesto según el cuadro: saluda, muestra la tablet y la deja en reposo cuando ya se ve chico.
      en(t) {
        if (t < 0.11) return { gesto: 'saludar' };
        if (t < 0.4) return { gesto: 'mostrar', pantalla: '4d' };
        return { gesto: 'reposo' };
      },
      // Mira a la cámara del primer plano.
      rumbo: Math.atan2(Math.sin((CERCA.az * Math.PI) / 180), Math.cos((CERCA.az * Math.PI) / 180)),
    },
    en(t) {
      // Dos tramos que se encadenan sin corte: el acercamiento al agente se
      // abre (k) hacia la órbita del héroe de siempre (m).
      // k: la cámara se aleja (radio y altura); km: el punto mirado pasa del
      // agente a la torre más tarde, para no perderlo mientras se abre el plano.
      const k = suave(tramo(t, 0.14, 0.5));
      const km = suave(tramo(t, 0.24, 0.55));
      const m = suave(tramo(t, 0.3, 1));
      const cabeza = [AGENTE.x, 0.3 + 1.15, AGENTE.z];
      const miraGeneral = [CENTRO[0], lerp(2, 9.5, m), CENTRO[2]];
      const mira = [lerp(cabeza[0], miraGeneral[0], km), lerp(cabeza[1], miraGeneral[1], km), lerp(cabeza[2], miraGeneral[2], km)];
      // Mientras saluda la cámara ya se mueve un poco: el scroll siempre hace algo.
      const azCerca = lerp(CERCA.az - 10, CERCA.az, suave(tramo(t, 0, 0.2)));
      const az = lerp(lerp(azCerca, 34, k), 97, m * k);
      // La altura sube antes que el radio: así la cámara pasa por encima del
      // cierre de la faena (2,4 m, a unos 6 m del agente) y no lo atraviesa.
      const ke = suave(tramo(t, 0.14, 0.36));
      const el = lerp(CERCA.el, lerp(30, 15, m), ke);
      const R = Math.exp(lerp(Math.log(CERCA.R), Math.log(lerp(178, 140, m)), k));
      const dia = diaPorAvance(tramo(t, 0.2, 0.9));
      // El texto de la landing va arriba a la izquierda: el sujeto a la derecha.
      const desfase = [lerp(-0.17 * R, lerp(-30, -6, m), km), lerp(0, -8, m) * km, 0];
      return { pos: orbita(az, el, R, mira), mira, dia, desfase };
    },
  },

  // La vertical del héroe con el agente (teléfonos, 9:16). Igual que la
  // horizontal pero cerrando como heroe_vertical: parada en el extremo turquesa
  // mirando a lo largo, con el edificio en los dos tercios de abajo.
  heroe_agente_vertical: {
    cuadros: 480,
    entorno: true,
    preparar: async (page) => { await apagarCanerias(page); await lente(page, 50); await realista(page); },
    terminar: encenderTodo,
    agente: {
      ...AGENTE,
      en: (t) => (t < 0.11 ? { gesto: 'saludar' } : t < 0.4 ? { gesto: 'mostrar', pantalla: '4d' } : { gesto: 'reposo' }),
      rumbo: (CERCA.az * Math.PI) / 180,
    },
    en(t) {
      const k = suave(tramo(t, 0.14, 0.5));
      const km = suave(tramo(t, 0.24, 0.55));
      const m = suave(tramo(t, 0.3, 1));
      // En vertical el agente va más abajo en el cuadro: arriba van los textos.
      const cabeza = [AGENTE.x, 0.3 + 1.55, AGENTE.z];
      const miraGeneral = [CENTRO[0], lerp(12, 17, m), CENTRO[2] - 6];
      const mira = [lerp(cabeza[0], miraGeneral[0], km), lerp(cabeza[1], miraGeneral[1], km), lerp(cabeza[2], miraGeneral[2], km)];
      const azCerca = lerp(CERCA.az - 10, CERCA.az, suave(tramo(t, 0, 0.2)));
      const az = lerp(lerp(azCerca, 166, k), 194, m * k);
      const el = lerp(CERCA.el, lerp(46, 30, m), k);
      const R = Math.exp(lerp(Math.log(CERCA.R + 1.2), Math.log(lerp(150, 122, m)), k));
      const dia = diaPorAvance(tramo(t, 0.2, 0.9));
      return { pos: orbita(az, el, R, mira), mira, dia };
    },
  },

  // El héroe: el terreno vacío y, mientras la cámara se abre y gira, el
  // edificio se levanta ciclo por ciclo hasta quedar de costado con los 8
  // colores. Pensada para scroll: el primer cuadro es el póster y el último se
  // sostiene mientras entra el texto.
  heroe: {
    cuadros: 420,
    preparar: async (page) => { await apagarCanerias(page); await lente(page, 36); },
    terminar: encenderTodo,
    en(t) {
      const m = suave(t);
      const az = lerp(34, 97, m);
      const el = lerp(30, 15, m);
      // R calculado para el lente de 36°: equivale a 108→84 con el de 60°.
      const R = lerp(178, 140, m);
      const mira = [CENTRO[0], lerp(2, 9.5, m), CENTRO[2]];
      const dia = diaPorAvance(tramo(t, 0.07, 0.86));
      // En la landing el texto va arriba a la izquierda: el sujeto parte 15 %
      // a la derecha (portada) y termina un poco más abajo (cierre con botón).
      // Ojo con el signo: en camera-controls un desfase Y POSITIVO sube el
      // sujeto en el cuadro (se probó: +8 lo dejó pisando el botón del cierre).
      const desfase = [lerp(-30, -6, m), lerp(0, -8, m), 0];
      return { pos: orbita(az, el, R, mira), mira, dia, desfase };
    },
  },

  // Versión vertical para teléfonos (9:16). No es un recorte de la horizontal:
  // el edificio mide 100 m de largo y en vertical quedaba cortado. La cámara se
  // para en el extremo turquesa y mira a lo largo; como el hormigonado parte
  // por el extremo rojo (el del fondo), el edificio crece acercándose.
  // `mira` alto deja el edificio en los dos tercios de abajo: arriba van textos.
  heroe_vertical: {
    cuadros: 420,
    preparar: async (page) => { await apagarCanerias(page); await lente(page, 50); },
    terminar: encenderTodo,
    en(t) {
      const m = suave(t);
      const az = lerp(166, 194, m);
      const el = lerp(46, 30, m);
      const R = lerp(150, 122, m);
      const mira = [CENTRO[0], lerp(12, 17, m), CENTRO[2] - 6];
      const dia = diaPorAvance(tramo(t, 0.07, 0.86));
      return { pos: orbita(az, el, R, mira), mira, dia };
    },
  },

  // Giro de 360° a mitad de la obra gruesa: abajo los ciclos ya hormigonados,
  // arriba los pisos que faltan. Es la sección "elige una fecha". El último
  // cuadro no se graba (t < 1): el giro cierra exacto sobre el primero y el
  // video queda en bucle sin salto.
  ciclos: {
    cuadros: 300,
    bucle: true,
    preparar: async (page) => { await apagarCanerias(page); await lente(page, 36); },
    terminar: encenderTodo,
    en(t) {
      const mira = [CENTRO[0], 8, CENTRO[2]];
      return { pos: orbita(40 + 360 * t, 24, 125, mira), mira, dia: 178 };
    },
  },

  // Héroe de cine (13-dic-2026, segunda vuelta). Matías sobre el primero: «la
  // primera parte no me gusta nada» (abría con el terreno vacío bajo un cielo
  // gris y el título tapaba la obra). Ahora: Panorámica levantada desde el
  // primer cuadro, desde el lado de la laguna con la fachada al sol, cámara que se mece en un arco corto
  // (va y vuelve: el bucle empalma sin salto) y la obra corrida a la derecha
  // con el desfase focal, para que el texto viva a la izquierda sin taparla.
  // El video publicado (13-dic) se grabó con R 138, desfase −0,16 R y nubes:
  // Matías lo aprobó así. Los valores de abajo son la versión corregida, sin grabar.
  // Bucle sobre el Mirador con las fachadas en obra. DIA = día del deslizador.
  mirador_cine: { cuadros: 600, bucle: true, entorno: true,
    preparar: async (page) => {
      const { aspecto, fijarDia } = await import('./estudio.mjs');
      await realista(page);
      // Las nubes corren en tiempo real: sus sombras saltan en el empalme del bucle.
      await aspecto(page, 'data-nubes', false);
      await fijarDia(page, Number(process.env.DIA ?? 322));
      await page.waitForTimeout(3000);
      console.log('escena:', JSON.stringify(await escenaMirador(page)));
      console.log('cordillera apagada:', await cordillera(page, false));
      await horaDelSol(page, Number(process.env.HORA ?? 11));
      await lente(page, Number(process.env.FOV ?? 30));
      await page.waitForTimeout(4000);
    },
    terminar: async (page) => { await quitarFijados(page); await cordillera(page, true); await encenderTodo(page); },
    en(t) {
      const o = Math.sin(2 * Math.PI * t), c = Math.cos(2 * Math.PI * t);
      const mira = [MIRADOR[0], Number(process.env.MIRA_Y ?? 9), MIRADOR[2]];
      const R = Number(process.env.R ?? 150) + 5 * c;
      const az = Number(process.env.AZ ?? 200) + 9 * o;
      return { pos: orbita(az, Number(process.env.EL ?? 16) + 1.5 * c, R, mira), mira, desfase: [-Number(process.env.DES ?? 0.2) * R, 0, 0] };
    } },
  heroe_cine: {
    cuadros: 600,
    bucle: true,
    entorno: true,
    preparar: async (page) => {
      // La fecha primero: al fijarla aparecen piezas (anclajes, ejes) que
      // realista() apaga; al revés, el primer cuadro salía con ellas.
      const { aspecto, fijarDia } = await import('./estudio.mjs');
      await fijarDia(page, 225);
      await page.waitForTimeout(3000);
      await apagarCanerias(page);
      await realista(page);
      await aspecto(page, 'data-realista', true);
      await aspecto(page, 'data-agua', false);
      // Las nubes corren en tiempo real, no por cuadro: sus sombras saltaban en
      // el empalme del bucle y al retomar una grabación cortada. Sin nubes la luz
      // queda fija.
      await aspecto(page, 'data-nubes', false);
      await horaDelSol(page, Number(process.env.HORA ?? 16));
      await lente(page, 32);
      await page.waitForTimeout(5000);
    },
    terminar: encenderTodo,
    en(t) {
      const o = Math.sin(2 * Math.PI * t);      // va y vuelve
      const c = Math.cos(2 * Math.PI * t);
      const mira = [CENTRO[0], 8, CENTRO[2]];
      const R = 162 + 5 * c;  // de más lejos: de cerca el edificio se metía detrás del título
      // 246°: el lado de la laguna, con la fachada al sol (el mejor cuadro de la órbita).
      const az = Number(process.env.AZ ?? 246) + 9 * o;
      // Sin `dia`: ya quedó en 225 en preparar(); si rodar.mjs lo vuelve a fijar
      // en el primer cuadro, reaparecen los ejes rojos que realista() apagó.
      return { pos: orbita(az, 15 + 1.5 * c, R, mira), mira, desfase: [-0.21 * R, 0, 0] };
    },
  },

  // Fondo en bucle para la banda del 4D y el contacto (13-dic-2026): Panorámica
  // terminada en modo realista, un giro completo lento. Igual que `ciclos`, el
  // último cuadro no se graba y el video empalma sin salto.
  orbita_final: {
    cuadros: 600,
    bucle: true,
    entorno: true,
    preparar: async (page) => {
      await apagarCanerias(page);
      await realista(page);
      const { aspecto } = await import('./estudio.mjs');
      await aspecto(page, 'data-realista', true);
      await aspecto(page, 'data-agua', false);
      // La laguna que se ve detrás es real (agua del mapa del barrio): queda.
      await lente(page, 32);
      await page.waitForTimeout(5000);
    },
    terminar: encenderTodo,
    en(t) {
      const mira = [CENTRO[0], 8, CENTRO[2]];
      return { pos: orbita(120 + 360 * t, 17, 150, mira), mira, dia: 225 };
    },
  },

  // El visor tal cual, con el programa a la vista: el deslizador avanza y el
  // modelo y el Gantt se mueven juntos. Para los cortos ("esto es el producto").
  ui: {
    cuadros: 240,
    ui: true,
    preparar: async (page) => {
      await apagarCanerias(page);
      await lente(page, 45);
      await prepararInterfaz(page);
    },
    terminar: encenderTodo,
    en(t) {
      const m = suave(t);
      const mira = [CENTRO[0], 8, CENTRO[2]];
      const dia = diaPorAvance(tramo(t, 0.05, 0.95));
      return { pos: orbita(lerp(60, 92, m), lerp(26, 20, m), 112, [mira[0], 6, mira[2]]), mira: [mira[0], 6, mira[2]], dia };
    },
  },
};
