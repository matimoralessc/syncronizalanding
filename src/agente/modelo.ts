/**
 * modelo.ts — El Agente Syncroniza, modelado en código.
 *
 * Por qué en código y no con un generador de IA: así cada pieza tiene nombre,
 * el cuerpo tiene esqueleto real (brazos, piernas y torso son mallas blandas que
 * se doblan en codos, rodillas y cintura), la cara del visor es una pantalla
 * viva y los logos son los reales, sin redibujar. Además pesa poco.
 *
 * Medidas: el personaje mide 1 unidad (se escala al usarlo). Mira hacia +Z.
 * Pose de descanso: T (brazos horizontales); las animaciones parten de ahí.
 */
import * as THREE from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Cara } from "./cara";

const URL_ISOTIPO = new URL("../assets/agente-isotipo.png", import.meta.url).href;
const URL_FUENTE = new URL("../assets/agente-geist.ttf", import.meta.url).href;
/** Nombre propio para no pisar ninguna fuente de la interfaz. */
const FUENTE = "Geist Agente";
// El isotipo y la fuente se cargan una vez para todos los agentes que se armen.
let recursos: Promise<THREE.Texture> | null = null;
function cargarRecursos(): Promise<THREE.Texture> {
  recursos ??= (async () => {
    const fuente = new FontFace(FUENTE, `url(${URL_FUENTE})`, { weight: "100 900" });
    await fuente.load(); document.fonts.add(fuente);
    const isotipo = await new THREE.TextureLoader().loadAsync(URL_ISOTIPO);
    isotipo.colorSpace = THREE.SRGBColorSpace; isotipo.anisotropy = 8;
    return isotipo;
  })();
  recursos.catch(() => { recursos = null; });
  return recursos;
}

const C = {
  marino: 0x1f3a8f, marinoOsc: 0x172c6e, celeste: 0x37b6ff, plata: 0xdfe7ef, blanco: 0xf4f6f8,
  guante: 0x18264f, cafe: 0x8a5228, cafeOsc: 0x5e3518, suela: 0x1c2230, metal: 0xc9d1d9, rojo: 0xd42a2a, negro: 0x0b0f18,
};

/** Material «dibujo animado»: sombreado en escalones como la ilustración. */
const escalones = (() => {
  const d = new Uint8Array([90, 150, 210, 255]);
  const t = new THREE.DataTexture(d, d.length, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (color: number | THREE.Color, extra: Partial<THREE.MeshToonMaterialParameters> = {}) =>
  new THREE.MeshToonMaterial({ color, gradientMap: escalones, ...extra });

// ── Texturas pintadas en canvas (UV propias: u = vuelta alrededor, 0,5 = frente) ──
function lienzo(w: number, h: number, pintar: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!; pintar(c);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const hex = (n: number) => "#" + n.toString(16).padStart(6, "0");

/**
 * Torso: overol marino con todo pintado sobre la tela (así se dobla con ella):
 * cintas plateadas, cierre, el parche bordado con el isotipo al pecho y
 * «SYNCRONIZA» en la espalda. Usa las UV propias de la esfera: u = 0,25 es el
 * frente, 0,5 el costado izquierdo (+X), 0,75 la espalda; la costura queda en
 * el costado derecho, bajo el brazo, donde no se ve.
 */
const TORSO = { centro: 0.52, radioY: 0.16 * 1.05 };
function texturaTorso(isotipo: HTMLImageElement, W = 4096): THREE.CanvasTexture {
  const H = W / 2;
  // fila del canvas para una altura del cuerpo (theta de la esfera)
  const fila = (y: number) => (Math.acos(THREE.MathUtils.clamp((y - TORSO.centro) / TORSO.radioY, -1, 1)) / Math.PI) * H;
  // ~1 unidad de cuerpo ≈ 3800 px a lo ancho en el pecho y la espalda
  const PX = W / (Math.PI * 2 * 0.179);
  return lienzo(W, H, (c) => {
    c.fillStyle = hex(C.marino); c.fillRect(0, 0, W, H);
    // sombra suave de tela hacia los costados (da volumen sin otra luz)
    for (const u0 of [0, 0.5, 1]) {
      const g = c.createLinearGradient(W * (u0 - 0.12), 0, W * (u0 + 0.12), 0);
      g.addColorStop(0, "rgba(10,20,60,0)"); g.addColorStop(0.5, "rgba(10,20,60,0.22)"); g.addColorStop(1, "rgba(10,20,60,0)");
      c.fillStyle = g; c.fillRect(W * (u0 - 0.12), 0, W * 0.24, H);
    }
    const cinta = (x: number, y: number, w: number, h: number) => {
      c.fillStyle = hex(C.plata); c.fillRect(x, y, w, h);
      c.fillStyle = "rgba(55,182,255,0.3)"; c.fillRect(x, y + h * 0.42, w, h * 0.16);
    };
    const pecho0 = fila(0.603), pecho1 = fila(0.583);
    cinta(0, pecho0, W, pecho1 - pecho0);
    const anchoV = 0.022 * PX;
    // verticales: adelante bajan hasta el cinturón; atrás solo arriba (tirantes), para dejar el nombre limpio
    for (const u of [0.25 - 0.095, 0.25 + 0.095]) cinta(W * u - anchoV / 2, 0, anchoV, fila(0.45));
    for (const u of [0.75 - 0.085, 0.75 + 0.085]) cinta(W * u - anchoV / 2, 0, anchoV, pecho0);
    // cierre con su tirador
    c.fillStyle = "#0f1d4d"; c.fillRect(W * 0.25 - 10, fila(0.68), 20, fila(0.44) - fila(0.68));
    c.fillStyle = "#c9d1d9"; c.fillRect(W * 0.25 - 4, fila(0.68), 8, fila(0.44) - fila(0.68));
    c.beginPath(); c.roundRect(W * 0.25 - 13, fila(0.632), 26, 60, 8); c.fill();

    // Parche bordado al pecho izquierdo, entre la cinta y el cinturón.
    {
      const cx = W * 0.318, cy = (fila(0.572) + fila(0.505)) / 2;
      const w = 0.045 * PX, h = fila(0.505) - fila(0.572) - 10;
      c.save(); c.translate(cx, cy);
      c.fillStyle = "rgba(5,12,40,0.35)"; c.beginPath(); c.roundRect(-w / 2 + 4, -h / 2 + 6, w, h, w * 0.16); c.fill();
      c.fillStyle = "#f6f8fb"; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * 0.16); c.fill();
      c.strokeStyle = "#20366F"; c.lineWidth = w * 0.03; c.setLineDash([w * 0.06, w * 0.045]);
      c.beginPath(); c.roundRect(-w / 2 + w * 0.07, -h / 2 + w * 0.07, w - w * 0.14, h - w * 0.14, w * 0.11); c.stroke();
      c.setLineDash([]);
      const ih = h * 0.66, iw = (isotipo.width * ih) / isotipo.height;
      c.drawImage(isotipo, -iw / 2, -ih / 2, iw, ih);
      c.restore();
    }

    // «SYNCRONIZA» en la espalda, Geist Bold plateado con contorno de tinta.
    {
      const cx = W * 0.75, cy = (fila(0.565) + fila(0.515)) / 2;
      const alto = fila(0.515) - fila(0.565);
      c.save(); c.translate(cx, cy);
      c.font = `760 ${alto * 0.95}px ${FUENTE}`; c.textAlign = "center"; c.textBaseline = "middle";
      (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${alto * 0.07}px`;
      const ancho = c.measureText("SYNCRONIZA").width, objetivo = 0.205 * PX;
      c.scale(objetivo / ancho, 1);
      c.lineJoin = "round"; c.lineWidth = alto * 0.16; c.strokeStyle = "#0c163a"; c.strokeText("SYNCRONIZA", 0, alto * 0.04);
      const g = c.createLinearGradient(0, -alto / 2, 0, alto / 2); g.addColorStop(0, "#f8fafd"); g.addColorStop(1, "#c4cfda");
      c.fillStyle = g; c.fillText("SYNCRONIZA", 0, alto * 0.04);
      c.restore();
    }
  });
}

/** Manga o pierna: marino con cintas en las posiciones dadas (fracción del largo). */
function texturaTubo(cintas: number[], ancho = 0.05, extremo?: number): THREE.CanvasTexture {
  return lienzo(512, 512, (c) => {
    c.fillStyle = hex(C.marino); c.fillRect(0, 0, 512, 512);
    for (const p of cintas) {
      c.fillStyle = hex(C.plata); c.fillRect(0, 512 * (1 - p) - 512 * ancho / 2, 512, 512 * ancho);
      c.fillStyle = "rgba(55,182,255,0.22)"; c.fillRect(0, 512 * (1 - p) - 2, 512, 4);
    }
    if (extremo !== undefined) { c.fillStyle = hex(C.celeste); c.fillRect(0, 512 * (1 - extremo), 512, 10); }
  });
}

/** UV propias por posición: u = ángulo alrededor del eje (0,5 = mirando a +Z), v = a lo largo. */
function uvAlrededor(g: THREE.BufferGeometry, eje: "x" | "y", centro: THREE.Vector2, desde: number, hasta: number): void {
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const a = eje === "y" ? Math.atan2(x - centro.x, z - centro.y) : Math.atan2(y - centro.x, z - centro.y);
    uv[i * 2] = a / (Math.PI * 2) + 0.5;
    const l = eje === "y" ? y : Math.abs(x);
    uv[i * 2 + 1] = (l - desde) / (hasta - desde);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

// ── Pantallas de la tablet ─────────────────────────────────────────────────
// Vistas mínimas de los productos, para que el agente «esté usando» Syncroniza
// en los videos. Datos de ejemplo: ninguna cifra es de una obra real.
export type Pantalla = "4d" | "curva" | "costos" | "programa" | "recorrido";
export const PANTALLAS: Record<Pantalla, string> = {
  "4d": "4D", curva: "Curva S", costos: "Costos", programa: "Programa", recorrido: "Recorrido 360",
};

const UI = { fondo: "#0b1426", panel: "#13203a", linea: "#24324e", texto: "#e9eef6", tenue: "#8fa3c0", azul: "#2a6cc9", celeste: "#37b6ff", marino: "#20366f", oceano: "#0c699d", rojo: "#ff5a5a", verde: "#3ecf8e" };

/** Marco común: barra con el isotipo, el producto y un chip a la derecha. */
function marco(isotipo: HTMLImageElement, producto: string, chip: string, dibujar: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  return lienzo(768, 512, (c) => {
    c.fillStyle = UI.fondo; c.fillRect(0, 0, 768, 512);
    c.fillStyle = UI.panel; c.fillRect(0, 0, 768, 64);
    const ih = 40, iw = (isotipo.width * ih) / isotipo.height; c.drawImage(isotipo, 20, 12, iw, ih);
    c.fillStyle = UI.texto; c.font = `700 26px ${FUENTE}`; c.textBaseline = "middle"; c.fillText(producto, 32 + iw, 33);
    c.font = `700 18px ${FUENTE}`; const w = c.measureText(chip).width + 34;
    c.fillStyle = UI.celeste; c.beginPath(); c.roundRect(748 - w, 18, w, 30, 15); c.fill();
    c.fillStyle = UI.fondo; c.fillText(chip, 748 - w + 17, 34);
    dibujar(c);
  });
}
const caja = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col = UI.panel) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill(); };
const txt = (c: CanvasRenderingContext2D, t: string, x: number, y: number, tam: number, col = UI.texto, peso = 500) => { c.fillStyle = col; c.font = `${peso} ${tam}px ${FUENTE}`; c.fillText(t, x, y); };

function pantallas(isotipo: HTMLImageElement): Record<Pantalla, THREE.CanvasTexture> {
  const d4 = marco(isotipo, "Syncroniza 4D", "EN VIVO", (c) => {
    const iso = (x: number, y: number, z: number): [number, number] => [300 + (x - z) * 0.87, 420 + (x + z) * 0.5 - y];
    const losa = (n: number, arriba: string, lado: string, frente: string) => {
      const y = n * 30, a = 150, b = 110, h = 26;
      const cara = (pts: [number, number][], col: string) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, yy], i) => (i ? c.lineTo(x, yy) : c.moveTo(x, yy))); c.closePath(); c.fill(); };
      cara([iso(0, y + h, 0), iso(a, y + h, 0), iso(a, y + h, b), iso(0, y + h, b)], arriba);
      cara([iso(0, y, b), iso(a, y, b), iso(a, y + h, b), iso(0, y + h, b)], frente);
      cara([iso(a, y, 0), iso(a, y, b), iso(a, y + h, b), iso(a, y + h, 0)], lado);
    };
    for (let n = 0; n < 8; n++) {
      if (n < 5) losa(n, "#5d9bf0", UI.azul, UI.marino);
      else if (n === 5) losa(n, "#7fd3ff", UI.celeste, UI.oceano);
      else losa(n, "rgba(160,175,200,0.35)", "rgba(120,135,160,0.3)", "rgba(90,105,130,0.3)");
    }
    caja(c, 500, 96, 248, 300);
    txt(c, "Avance de obra", 520, 128, 20, UI.tenue);
    txt(c, "68%", 520, 190, 64, UI.texto, 760);
    caja(c, 520, 232, 208, 14, UI.linea); caja(c, 520, 232, 141, 14, UI.celeste);
    const fila = (y: number, col: string, t: string) => { c.fillStyle = col; c.beginPath(); c.arc(530, y, 7, 0, Math.PI * 2); c.fill(); txt(c, t, 548, y + 1, 19, "#c9d4e4"); };
    fila(286, UI.azul, "Pisos 1 a 5 listos"); fila(322, UI.celeste, "Piso 6 en curso"); fila(358, "rgba(160,175,200,0.6)", "Pisos 7 y 8");
    c.fillStyle = UI.panel; c.fillRect(0, 452, 768, 60);
    ([[30, 210, UI.azul], [190, 180, UI.celeste], [330, 160, UI.oceano], [470, 240, "#3a4a66"]] as const).forEach(([x, w, col], i) => caja(c, x, 462 + (i % 2) * 22, w, 14, col));
    c.fillStyle = UI.rojo; c.fillRect(420, 452, 3, 60);
  });

  const curva = marco(isotipo, "Syncroniza Control", "CURVA S", (c) => {
    caja(c, 20, 84, 500, 408);
    txt(c, "Avance acumulado", 44, 116, 20, UI.tenue);
    const x0 = 60, y0 = 460, w = 430, h = 300;
    c.strokeStyle = UI.linea; c.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(x0, y0 - (h * i) / 4); c.lineTo(x0 + w, y0 - (h * i) / 4); c.stroke(); }
    const S = (t: number) => 1 / (1 + Math.exp(-(t - 0.5) * 9));
    const norm = (t: number) => (S(t) - S(0)) / (S(1) - S(0));
    // programado: línea punteada; real: celeste hasta hoy, un poco atrasado
    c.setLineDash([10, 8]); c.strokeStyle = "#6f86ad"; c.lineWidth = 4; c.beginPath();
    for (let i = 0; i <= 60; i++) { const t = i / 60; const p: [number, number] = [x0 + t * w, y0 - norm(t) * h]; i ? c.lineTo(...p) : c.moveTo(...p); }
    c.stroke(); c.setLineDash([]);
    const hoy = 0.62;
    c.strokeStyle = UI.celeste; c.lineWidth = 6; c.beginPath();
    for (let i = 0; i <= 40; i++) { const t = (i / 40) * hoy; const p: [number, number] = [x0 + t * w, y0 - norm(t) * h * 0.94]; i ? c.lineTo(...p) : c.moveTo(...p); }
    c.stroke();
    c.fillStyle = UI.celeste; c.beginPath(); c.arc(x0 + hoy * w, y0 - norm(hoy) * h * 0.94, 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = UI.rojo; c.fillRect(x0 + hoy * w - 1, y0 - h - 10, 3, h + 10);
    txt(c, "HOY", x0 + hoy * w - 18, y0 - h - 22, 16, UI.rojo, 700);
    caja(c, 540, 84, 208, 126); txt(c, "Real", 560, 114, 19, UI.tenue); txt(c, "64%", 560, 168, 52, UI.celeste, 760);
    caja(c, 540, 224, 208, 126); txt(c, "Programado", 560, 254, 19, UI.tenue); txt(c, "68%", 560, 308, 52, UI.texto, 760);
    caja(c, 540, 364, 208, 128); txt(c, "Desvío", 560, 394, 19, UI.tenue); txt(c, "−4 pts", 560, 448, 44, "#ffb347", 760);
  });

  const costos = marco(isotipo, "Syncroniza Control", "COSTOS", (c) => {
    const kpi = (x: number, t: string, v: string, col: string) => { caja(c, x, 84, 232, 112); txt(c, t, x + 20, 114, 19, UI.tenue); txt(c, v, x + 20, 164, 40, col, 760); };
    kpi(20, "Presupuesto", "UF 84.200", UI.texto); kpi(268, "Gastado real", "UF 51.630", UI.celeste); kpi(516, "Resultado", "+ UF 2.140", UI.verde);
    caja(c, 20, 212, 728, 280);
    txt(c, "Gastado vs presupuesto por partida", 44, 244, 20, UI.tenue);
    const partidas: [string, number, number][] = [["Obra gruesa", 0.92, 0.88], ["Terminaciones", 0.41, 0.45], ["Instalaciones", 0.63, 0.58], ["Fachada", 0.28, 0.3], ["Obras exteriores", 0.12, 0.1]];
    partidas.forEach(([n, g, p], i) => {
      const y = 276 + i * 42;
      txt(c, n, 44, y + 10, 18, "#c9d4e4");
      caja(c, 250, y, 470, 20, UI.linea);
      caja(c, 250, y, 470 * g, 20, g > p ? "#ffb347" : UI.azul);
      c.fillStyle = UI.texto; c.fillRect(250 + 470 * p - 1, y - 4, 3, 28);
    });
  });

  const programa = marco(isotipo, "Syncroniza Control", "SEMANA 32", (c) => {
    const dias = ["Lun", "Mar", "Mié", "Jue", "Vie"];
    const tareas: [number, number, string, string][] = [
      [0, 0, "Moldaje losa P6", UI.azul], [0, 1, "Enfierradura muros", UI.oceano], [1, 0, "Hormigón losa P6", UI.celeste],
      [1, 1, "Tabiques P3", UI.azul], [2, 0, "Descimbre P5", UI.oceano], [2, 1, "Ventanas P2", "#3a4a66"],
      [3, 0, "Moldaje muros P7", UI.azul], [3, 1, "Pintura P1", UI.celeste], [4, 0, "Recepción ITO", UI.verde],
    ];
    dias.forEach((d, i) => { caja(c, 20 + i * 146, 84, 136, 330); txt(c, d, 40 + i * 146, 114, 20, UI.tenue, 700); });
    tareas.forEach(([dia, k, t, col]) => {
      const x = 28 + dia * 146, y = 136 + k * 92;
      caja(c, x, y, 120, 80, col);
      c.fillStyle = UI.texto; c.font = `600 16px ${FUENTE}`;
      const palabras = t.split(" "); let linea = "", yy = y + 24;
      for (const p of palabras) { if (c.measureText(linea + p).width > 104) { c.fillText(linea, x + 10, yy); linea = ""; yy += 20; } linea += p + " "; }
      c.fillText(linea, x + 10, yy);
    });
    caja(c, 20, 428, 728, 64);
    txt(c, "Cumplimiento del plan (PPC)", 44, 461, 20, UI.tenue);
    caja(c, 360, 452, 300, 16, UI.linea); caja(c, 360, 452, 246, 16, UI.verde);
    txt(c, "82%", 676, 461, 26, UI.texto, 760);
  });

  const recorrido = marco(isotipo, "Recorrido 360", "PISO 6", (c) => {
    // panorámica interior: cielo por la ventana, losa, pilares y pasillo en fuga
    const g = c.createLinearGradient(0, 64, 0, 452); g.addColorStop(0, "#9cc4e8"); g.addColorStop(0.45, "#c9d6e2"); g.addColorStop(0.46, "#8d939b"); g.addColorStop(1, "#5d636b");
    c.fillStyle = g; c.fillRect(0, 64, 768, 388);
    c.fillStyle = "#b7bec6"; c.fillRect(0, 64, 768, 44);
    c.fillStyle = "#a3abb4";
    c.beginPath(); c.moveTo(0, 108); c.lineTo(300, 200); c.lineTo(468, 200); c.lineTo(768, 108); c.lineTo(768, 64); c.lineTo(0, 64); c.fill();
    c.fillStyle = "#6c737c"; c.beginPath(); c.moveTo(0, 452); c.lineTo(300, 300); c.lineTo(468, 300); c.lineTo(768, 452); c.fill();
    for (const [x, w] of [[60, 46], [200, 30], [538, 30], [662, 46]] as const) { c.fillStyle = "#c2c8cf"; c.fillRect(x, 108, w, 300); c.fillStyle = "#9aa2ab"; c.fillRect(x + w * 0.7, 108, w * 0.3, 300); }
    c.fillStyle = "#e9eef3"; c.fillRect(330, 200, 108, 100);
    // puntos de interés
    for (const [x, y] of [[384, 250], [140, 330], [620, 300]] as const) {
      c.fillStyle = "rgba(55,182,255,0.35)"; c.beginPath(); c.arc(x, y, 22, 0, Math.PI * 2); c.fill();
      c.fillStyle = UI.celeste; c.beginPath(); c.arc(x, y, 11, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 11, 0, Math.PI * 2); c.stroke();
    }
    // línea de tiempo: la «máquina del tiempo» del recorrido
    c.fillStyle = UI.panel; c.fillRect(0, 452, 768, 60);
    txt(c, "Mar", 24, 483, 17, UI.tenue); txt(c, "Hoy", 712, 483, 17, UI.tenue);
    caja(c, 72, 476, 624, 10, UI.linea); caja(c, 72, 476, 470, 10, UI.celeste);
    c.fillStyle = UI.texto; c.beginPath(); c.arc(542, 481, 11, 0, Math.PI * 2); c.fill();
  });

  return { "4d": d4, curva, costos, programa, recorrido };
}

// ── Esqueleto ──────────────────────────────────────────────────────────────
export interface Huesos {
  raiz: THREE.Bone; columna: THREE.Bone; pecho: THREE.Bone; cuello: THREE.Bone; cabeza: THREE.Bone;
  hombroI: THREE.Bone; brazoI: THREE.Bone; antebrazoI: THREE.Bone; manoI: THREE.Bone;
  hombroD: THREE.Bone; brazoD: THREE.Bone; antebrazoD: THREE.Bone; manoD: THREE.Bone;
  musloI: THREE.Bone; piernaI: THREE.Bone; pieI: THREE.Bone;
  musloD: THREE.Bone; piernaD: THREE.Bone; pieD: THREE.Bone;
}

// Posiciones de descanso (mundo). I = izquierda del personaje (+X), D = derecha (−X).
const P = {
  raiz: [0, 0.40, 0], columna: [0, 0.47, 0], pecho: [0, 0.56, 0], cuello: [0, 0.655, 0], cabeza: [0, 0.69, 0],
  hombro: [0.12, 0.6, 0], brazo: [0.185, 0.6, 0], antebrazo: [0.33, 0.6, 0], mano: [0.465, 0.6, 0],
  muslo: [0.1, 0.375, 0], pierna: [0.1, 0.215, 0], pie: [0.1, 0.075, 0],
} as const;

function crearEsqueleto(): { huesos: Huesos; lista: THREE.Bone[] } {
  const lista: THREE.Bone[] = [];
  const mundo = new Map<THREE.Bone, THREE.Vector3>();
  const hueso = (nombre: string, pos: readonly number[], padre: THREE.Bone | null, espejo = 1) => {
    const b = new THREE.Bone(); b.name = nombre;
    const w = new THREE.Vector3(pos[0] * espejo, pos[1], pos[2]);
    mundo.set(b, w);
    if (padre) { b.position.copy(w).sub(mundo.get(padre)!); padre.add(b); } else b.position.copy(w);
    lista.push(b); return b;
  };
  const raiz = hueso("raiz", P.raiz, null);
  const columna = hueso("columna", P.columna, raiz);
  const pecho = hueso("pecho", P.pecho, columna);
  const cuello = hueso("cuello", P.cuello, pecho);
  const cabeza = hueso("cabeza", P.cabeza, cuello);
  const brazo = (s: number, n: string) => {
    const h = hueso("hombro" + n, P.hombro, pecho, s);
    const b = hueso("brazo" + n, P.brazo, h, s);
    const a = hueso("antebrazo" + n, P.antebrazo, b, s);
    const m = hueso("mano" + n, P.mano, a, s);
    return [h, b, a, m];
  };
  const pierna = (s: number, n: string) => {
    const mu = hueso("muslo" + n, P.muslo, raiz, s);
    const pi = hueso("pierna" + n, P.pierna, mu, s);
    const pe = hueso("pie" + n, P.pie, pi, s);
    return [mu, pi, pe];
  };
  const [hombroI, brazoI, antebrazoI, manoI] = brazo(1, "I");
  const [hombroD, brazoD, antebrazoD, manoD] = brazo(-1, "D");
  const [musloI, piernaI, pieI] = pierna(1, "I");
  const [musloD, piernaD, pieD] = pierna(-1, "D");
  return {
    huesos: { raiz, columna, pecho, cuello, cabeza, hombroI, brazoI, antebrazoI, manoI, hombroD, brazoD, antebrazoD, manoD, musloI, piernaI, pieI, musloD, piernaD, pieD },
    lista,
  };
}

/**
 * Pesos de piel por tramos a lo largo de un eje: cada vértice se reparte entre
 * dos huesos vecinos con una transición suave en la articulación. Es lo que hace
 * que el codo y la rodilla se doblen como tela y no como bisagra.
 */
function pesar(g: THREE.BufferGeometry, eje: "x" | "y", tramos: { hueso: number; desde: number }[], suave = 0.035, absoluto = false): void {
  const p = g.attributes.position as THREE.BufferAttribute;
  const idx = new Uint16Array(p.count * 4), pes = new Float32Array(p.count * 4);
  const orden = [...tramos].sort((a, b) => a.desde - b.desde);
  for (let i = 0; i < p.count; i++) {
    let s = eje === "x" ? p.getX(i) : p.getY(i);
    if (absoluto) s = Math.abs(s);
    let k = 0;
    while (k + 1 < orden.length && s >= orden[k + 1].desde) k++;
    const a = orden[k], b = orden[k + 1];
    let t = 0;
    if (b) t = THREE.MathUtils.smoothstep(s, b.desde - suave, b.desde + suave);
    const prev = orden[k - 1];
    if (prev && s < a.desde + suave) {
      const t2 = THREE.MathUtils.smoothstep(s, a.desde - suave, a.desde + suave);
      idx.set([prev.hueso, a.hueso, 0, 0], i * 4); pes.set([1 - t2, t2, 0, 0], i * 4); continue;
    }
    idx.set([a.hueso, b ? b.hueso : a.hueso, 0, 0], i * 4); pes.set([1 - t, t, 0, 0], i * 4);
  }
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(idx, 4));
  g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(pes, 4));
}

/** Perfil de revolución → geometría a lo largo de un eje, de `desde` a `hasta`. */
function torno(perfil: [number, number][], segmentos = 24): THREE.BufferGeometry {
  return new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segmentos);
}

// ── El agente ───────────────────────────────────────────────────────────────
export interface Agente {
  raiz: THREE.Group;
  huesos: Huesos;
  cara: Cara;
  /** Objetos que se pueden prender y apagar: tablet, cámara 360. */
  accesorios: { tablet: THREE.Object3D; camara360: THREE.Object3D };
  /** Cambia lo que muestra la tablet. */
  ponerPantalla: (p: Pantalla) => void;
}

/**
 * Arma un agente. `detalle`: «alto» para videos de cerca (tela en 4K); «normal»
 * para el 4D, donde se ve de lejos y cada megabyte de textura cuenta.
 */
export async function crearAgente(detalle: "alto" | "normal" = "alto"): Promise<Agente> {
  const raiz = new THREE.Group(); raiz.name = "Agente Syncroniza";
  const isotipo = await cargarRecursos();
  const { huesos: H, lista } = crearEsqueleto();
  raiz.add(H.raiz);
  const esqueleto = new THREE.Skeleton(lista);
  const iH = (b: THREE.Bone) => lista.indexOf(b);
  const piel = (g: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.SkinnedMesh(g, mat);
    m.castShadow = m.receiveShadow = true;
    raiz.add(m); m.bind(esqueleto); return m;
  };
  raiz.updateMatrixWorld(true);

  // Torso: un huevo achatado de adelante hacia atrás, de la cadera al cuello.
  {
    const g = new THREE.SphereGeometry(0.16, 64, 40); g.scale(1.12, 1.05, 0.82); g.translate(0, TORSO.centro, 0);
    pesar(g, "y", [{ hueso: iH(H.raiz), desde: 0 }, { hueso: iH(H.columna), desde: 0.46 }, { hueso: iH(H.pecho), desde: 0.55 }], 0.04);
    piel(g, toon(0xffffff, { map: texturaTorso(isotipo.image as HTMLImageElement, detalle === "alto" ? 4096 : 2048) }));
  }
  // Cadera y entrepierna: para que no se vea un hueco entre torso y piernas.
  {
    // Envuelve el arranque de las piernas: sin ella el pantalón asoma como dos columnas.
    const g = new THREE.SphereGeometry(0.15, 48, 28); g.scale(1.2, 0.78, 0.86); g.translate(0, 0.378, 0);
    pesar(g, "y", [{ hueso: iH(H.raiz), desde: 0 }]);
    piel(g, toon(C.marino));
  }
  // Brazos (manga blanda: hombro → codo → muñeca), con puño ancho y cintas.
  for (const [s, hb, b, a, m] of [[1, H.hombroI, H.brazoI, H.antebrazoI, H.manoI], [-1, H.hombroD, H.brazoD, H.antebrazoD, H.manoD]] as const) {
    const perfil: [number, number][] = [[0.0, 0.12], [0.05, 0.125], [0.066, 0.16], [0.062, 0.25], [0.056, 0.33], [0.055, 0.40], [0.06, 0.41], [0.063, 0.445], [0.058, 0.452], [0.0, 0.455]];
    const g = torno(perfil, 20); g.rotateZ(-Math.PI / 2); g.translate(0, 0.6, 0); // a lo largo de +X
    if (s < 0) g.scale(-1, 1, 1);
    // UV alrededor del brazo (eje X): u a lo largo de la vuelta, v a lo largo
    uvAlrededor(g, "x", new THREE.Vector2(0.6, 0), 0.12, 0.455);
    if (s < 0) { // el espejo invierte las caras
      const ix = g.index!; for (let i = 0; i < ix.count; i += 3) { const t = ix.getX(i); ix.setX(i, ix.getX(i + 2)); ix.setX(i + 2, t); }
    }
    pesar(g, "x", [{ hueso: iH(hb), desde: 0 }, { hueso: iH(b), desde: 0.19 }, { hueso: iH(a), desde: 0.33 }, { hueso: iH(m), desde: 0.455 }], 0.03, true);
    piel(g, toon(0xffffff, { map: texturaTubo([0.3, 0.86], 0.07, 0.955) }));
    // Guante (mitón) rígido en la mano.
    const guante = new THREE.Group();
    const palma = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), toon(C.guante)); palma.scale.set(1.25, 0.6, 0.95); palma.position.x = 0.045;
    const pulgar = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.035, 6, 10), toon(C.guante)); pulgar.rotation.x = Math.PI / 2; pulgar.position.set(0.025, 0, 0.05);
    const puno = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.022, 18), toon(C.marinoOsc)); puno.rotation.z = Math.PI / 2; puno.position.x = 0.004;
    guante.add(palma, pulgar, puno);
    guante.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
    if (s < 0) guante.scale.x = -1;
    m.add(guante);
  }
  // Piernas: pantalón ancho con basta doblada y dos cintas abajo.
  for (const [s, mu, pi] of [[1, H.musloI, H.piernaI], [-1, H.musloD, H.piernaD]] as const) {
    // Perfil: basta ancha, se angosta en la canilla, rodilla, muslo y se cierra
    // hacia adentro arriba para quedar escondido bajo la cadera.
    const perfil: [number, number][] = [[0.0, 0.08], [0.088, 0.085], [0.091, 0.13], [0.083, 0.14], [0.075, 0.2], [0.078, 0.24], [0.082, 0.3], [0.078, 0.35], [0.064, 0.39], [0.0, 0.405]];
    const g = torno(perfil, 40); g.translate(0.097 * s, 0, 0);
    uvAlrededor(g, "y", new THREE.Vector2(0.1 * s, 0), 0.08, 0.41);
    pesar(g, "y", [{ hueso: iH(pi), desde: 0 }, { hueso: iH(mu), desde: 0.215 }], 0.035);
    piel(g, toon(0xffffff, { map: texturaTubo([0.13, 0.22], 0.07) }));
    // Rodillera: va en la canilla, justo bajo la articulación.
    const rod = new THREE.Group(); rod.position.set(0, -0.012, 0.074); rod.rotation.x = -0.08;
    const pad = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.07, 0.024, 3, 0.011), toon(C.guante));
    const centro = new THREE.Mesh(new RoundedBoxGeometry(0.042, 0.036, 0.01, 2, 0.006), toon(0x2b3b6e)); centro.position.z = 0.012;
    const correa = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 40), toon(0x101a38)); correa.rotation.x = Math.PI / 2; correa.scale.set(0.082, 0.082, 0.1); correa.position.set(0, -0.01, -0.074);
    rod.add(pad, centro, correa);
    rod.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
    pi.add(rod);
  }
  // Botas: caña café, puntera, suela gruesa oscura (rígidas en el pie).
  for (const pie of [H.pieI, H.pieD]) {
    const bota = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), toon(C.cafe)); cuerpo.scale.set(1.05, 0.75, 1.45); cuerpo.position.set(0, -0.012, 0.03);
    const cana = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.074, 0.06, 20), toon(C.cafe)); cana.position.set(0, 0.02, -0.005);
    const puntera = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 12), toon(C.cafeOsc)); puntera.scale.set(1.3, 0.75, 1); puntera.position.set(0, -0.03, 0.1);
    const suela = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 24), toon(C.suela)); suela.scale.set(1.05, 1, 1.6); suela.position.set(0, -0.062, 0.035);
    bota.add(cuerpo, cana, puntera, suela);
    bota.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
    pie.add(bota);
  }
  // Cinturón: una franja que abraza la cadera (no un anillo), hebilla, dos
  // cartucheras redondeadas y herramientas que asoman: llave a la derecha,
  // alicate rojo a la izquierda, huincha amarilla atrás.
  {
    const cint = new THREE.Group(); H.raiz.add(cint); cint.position.y = 0.04;
    const ancho = 0.034;
    const banda = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, ancho, 56, 1, true), toon(C.cafe, { side: THREE.DoubleSide }));
    banda.scale.set(0.162, 1, 0.122);
    const borde = (y: number) => { const t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 56), toon(C.cafeOsc)); t.rotation.x = Math.PI / 2; t.scale.set(0.162, 0.122, 0.12); t.position.y = y; return t; };
    const hebilla = new THREE.Mesh(new RoundedBoxGeometry(0.046, 0.04, 0.01, 2, 0.006), toon(C.metal)); hebilla.position.set(0, 0, 0.124);
    const pasador = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.022, 0.012, 2, 0.004), toon(C.cafeOsc)); pasador.position.set(0, 0, 0.127);
    cint.add(banda, borde(ancho / 2), borde(-ancho / 2), hebilla, pasador);
    for (const s of [1, -1]) {
      const bolsa = new THREE.Group(); bolsa.position.set(0.128 * s, -0.035, 0.075); bolsa.rotation.y = 0.75 * s;
      const caja = new THREE.Mesh(new RoundedBoxGeometry(0.068, 0.078, 0.042, 3, 0.012), toon(C.cafe));
      const tapa = new THREE.Mesh(new RoundedBoxGeometry(0.072, 0.03, 0.046, 3, 0.01), toon(C.cafeOsc)); tapa.position.set(0, 0.03, 0.002);
      const broche = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 10), toon(C.metal)); broche.rotation.x = Math.PI / 2; broche.position.set(0, 0.022, 0.026);
      bolsa.add(caja, tapa, broche);
      if (s < 0) { // llave inglesa asomando
        const mango = new THREE.Mesh(new RoundedBoxGeometry(0.013, 0.07, 0.006, 2, 0.003), toon(C.metal)); mango.position.set(0.016, 0.06, -0.004);
        const boca = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.005, 6, 14, Math.PI * 1.45), toon(C.metal)); boca.position.set(0.016, 0.1, -0.004); boca.rotation.z = -Math.PI * 0.22;
        bolsa.add(mango, boca);
      } else { // alicate rojo: dos mangos y la punta metálica
        for (const k of [-1, 1]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.045, 4, 8), toon(C.rojo)); m.position.set(-0.012 + k * 0.006, 0.05, -0.004); m.rotation.z = k * 0.12; bolsa.add(m); }
        const punta = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.028, 8), toon(C.metal)); punta.position.set(-0.012, 0.094, -0.004); bolsa.add(punta);
      }
      cint.add(bolsa);
    }
    // huincha de medir atrás a la derecha
    const huincha = new THREE.Group(); huincha.position.set(-0.075, -0.012, -0.11); huincha.rotation.y = Math.PI + 0.55;
    const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.05, 0.024, 3, 0.012), toon(0xf2c230));
    const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.026, 14), toon(C.suela)); centro.rotation.x = Math.PI / 2;
    huincha.add(cuerpo, centro); cint.add(huincha);
    cint.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
  }
  // Radio portátil enganchada al pecho derecho, con antena y luz celeste.
  {
    const radio = new THREE.Group(); radio.position.set(-0.07, -0.008, 0.126); radio.rotation.set(-0.12, -0.42, 0.04);
    const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.062, 0.02, 3, 0.007), toon(0x1a1f2b));
    const rejilla = new THREE.Mesh(new RoundedBoxGeometry(0.026, 0.024, 0.004, 2, 0.002), toon(0x2b3242)); rejilla.position.set(0, -0.012, 0.01);
    const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.011), new THREE.MeshBasicMaterial({ color: 0x37b6ff })); pantalla.position.set(0, 0.014, 0.0102);
    const antena = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.04, 4, 8), toon(0x1a1f2b)); antena.position.set(0.01, 0.055, 0);
    const perilla = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 10), toon(C.rojo)); perilla.position.set(-0.009, 0.034, 0);
    const clip = new THREE.Mesh(new RoundedBoxGeometry(0.014, 0.03, 0.006, 2, 0.002), toon(C.metal)); clip.position.set(0, 0.008, -0.012);
    radio.add(cuerpo, rejilla, pantalla, antena, perilla, clip);
    radio.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
    H.pecho.add(radio);
  }
  // Cuello del overol.
  {
    const cuello = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.02, 10, 28), toon(C.marinoOsc)); cuello.rotation.x = Math.PI / 2; cuello.position.y = -0.005;
    H.cuello.add(cuello);
  }

  // ── Cabeza: visor-pantalla bajo un casco blanco con cámaras ────────────────
  const cara = new Cara(512);
  const cabeza = new THREE.Group(); H.cabeza.add(cabeza);
  cabeza.position.set(0, 0.095, 0);
  // Visor: esfera negra brillante. Dos mitades: la de adelante lleva la pantalla
  // con UV planas (vista de frente); la de atrás es negra lisa. Así ningún
  // triángulo cruza la cara y no aparecen rayas de luz en los costados.
  {
    const vidrio = { roughness: 0.12, metalness: 0.35 };
    const adelante = new THREE.SphereGeometry(0.165, 48, 32, 0, Math.PI); adelante.scale(1.08, 0.95, 1);
    const p = adelante.attributes.position as THREE.BufferAttribute; const uv = adelante.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.27 + 0.5, p.getY(i) / 0.25 + 0.47);
    const visor = new THREE.Mesh(adelante, new THREE.MeshStandardMaterial({ color: C.negro, emissive: 0xffffff, emissiveMap: cara.textura, ...vidrio }));
    visor.name = "visor"; cabeza.add(visor);
    const atras = new THREE.SphereGeometry(0.165, 48, 32, Math.PI, Math.PI); atras.scale(1.08, 0.95, 1);
    cabeza.add(new THREE.Mesh(atras, new THREE.MeshStandardMaterial({ color: C.negro, ...vidrio })));
  }
  // Marco blanco del visor.
  {
    const marco = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.016, 12, 48), toon(C.blanco)); marco.scale.set(1.12, 0.98, 1); marco.position.z = 0.075;
    cabeza.add(marco);
  }
  // Casco: cúpula, cresta central, ala y banda con cámaras; módulos «auriculares» a los lados.
  const casco = new THREE.Group(); cabeza.add(casco); casco.position.y = 0.068;
  const domo = new THREE.Mesh(new THREE.SphereGeometry(0.2, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), toon(C.blanco, { color: C.blanco }));
  domo.scale.set(1.07, 1, 1.1); domo.name = "domo"; casco.add(domo);
  const cresta = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 10, 40, Math.PI * 0.62), toon(0xe9edf2)); cresta.rotation.set(0, Math.PI / 2, 0); cresta.scale.set(1.1, 1.0, 1.07); casco.add(cresta);
  const ala = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.022, 10, 56), toon(0xe3e8ee)); ala.rotation.x = Math.PI / 2; ala.scale.set(1.08, 1.12, 1); ala.position.y = 0.012; casco.add(ala);
  // Linterna de casco al frente (la cámara de verdad es la 360 de arriba).
  {
    const lint = new THREE.Group(); lint.position.set(0, 0.046, 0.21); lint.rotation.x = -0.25;
    const caja = new THREE.Mesh(new RoundedBoxGeometry(0.058, 0.03, 0.026, 3, 0.009), toon(0x1a1f2b));
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.0105, 0.003, 8, 20), toon(C.metal)); aro.position.z = 0.0135;
    const vidrio = new THREE.Mesh(new THREE.CircleGeometry(0.0105, 20), new THREE.MeshBasicMaterial({ color: 0xfff6d8 })); vidrio.position.z = 0.0132;
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.0035, 10), new THREE.MeshBasicMaterial({ color: C.celeste })); led.position.set(0.019, 0, 0.0132);
    lint.add(caja, aro, vidrio, led); casco.add(lint);
  }
  for (const s of [1, -1]) {
    const oreja = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 24), toon(0x1a1f2b)); oreja.rotation.z = Math.PI / 2; oreja.position.set(0.205 * s, -0.04, 0);
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 24), new THREE.MeshBasicMaterial({ color: C.celeste })); anillo.rotation.y = Math.PI / 2; anillo.position.set(0.227 * s, -0.04, 0);
    casco.add(oreja, anillo);
  }
  casco.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });

  // ── Isotipo real en el casco (frente y nuca); parche y nombre van pintados en el torso ──
  raiz.updateMatrixWorld(true);
  const calcomania = (malla: THREE.Mesh, pos: THREE.Vector3, rot: THREE.Euler, tam: THREE.Vector3, tex: THREE.Texture, padre: THREE.Object3D) => {
    const g = new DecalGeometry(malla, pos, rot, tam);
    // la calcomanía viene en coordenadas de mundo: se pasa a las del padre
    const inv = new THREE.Matrix4().copy(padre.matrixWorld).invert();
    g.applyMatrix4(inv);
    const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ map: tex, gradientMap: escalones, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    padre.add(m); return m;
  };
  const wDomo = (x: number, y: number, z: number) => domo.localToWorld(new THREE.Vector3(x, y, z));
  calcomania(domo, wDomo(0, 0.128, 0.155), new THREE.Euler(-0.68, 0, 0), new THREE.Vector3(0.08, 0.12, 0.2), isotipo, casco);
  calcomania(domo, wDomo(0, 0.12, -0.165), new THREE.Euler(-0.65, Math.PI, 0), new THREE.Vector3(0.05, 0.08, 0.2), isotipo, casco);

  // ── Accesorios ─────────────────────────────────────────────────────────────
  // Tablet: cuelga del pecho (no de una mano) y los brazos la alcanzan con IK;
  // así queda firme entre las dos manos. La pantalla muestra el 4D: el edificio
  // por pisos (hecho, en curso, por hacer) y la barra de avance.
  const tablet = new THREE.Group(); tablet.name = "tablet"; tablet.visible = false;
  const vistas = pantallas(isotipo.image as HTMLImageElement);
  const materialPantalla = new THREE.MeshBasicMaterial({ map: vistas["4d"] });
  const ponerPantalla = (p: Pantalla) => { materialPantalla.map = vistas[p]; materialPantalla.needsUpdate = true; };
  {
    const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.118, 0.012, 3, 0.006), toon(0x1a1f2b));
    const funda = new THREE.Mesh(new RoundedBoxGeometry(0.182, 0.13, 0.008, 3, 0.012), toon(0x2a6cc9)); funda.position.z = -0.005;
    const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.156, 0.104), materialPantalla);
    pantalla.position.z = 0.0062;
    tablet.add(funda, cuerpo, pantalla);
    tablet.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
    tablet.scale.setScalar(1.15);
    H.pecho.add(tablet);
  }
  // Cámara 360 sobre el casco: cuerpo alto y delgado con dos lentes ojo de pez
  // (uno adelante, otro atrás), como las de verdad, sobre una base con rótula.
  const camara360 = new THREE.Group(); camara360.name = "cámara 360"; camara360.visible = false;
  {
    const oscuro = toon(0x1a1f2b);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.012, 16), oscuro); base.position.y = 0.006;
    const rotula = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 10), toon(C.metal)); rotula.position.y = 0.016;
    const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(0.044, 0.1, 0.028, 3, 0.012), oscuro); cuerpo.position.y = 0.072;
    const franja = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.006, 0.03), new THREE.MeshBasicMaterial({ color: C.celeste })); franja.position.y = 0.05;
    camara360.add(base, rotula, cuerpo, franja);
    for (const s of [1, -1]) {
      const anillo = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.008, 24), toon(0x2b3242)); anillo.rotation.x = Math.PI / 2; anillo.position.set(0, 0.096, 0.016 * s);
      const lente = new THREE.Mesh(new THREE.SphereGeometry(0.016, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0c1428, emissive: 0x0a2a6a, emissiveIntensity: 0.6, roughness: 0.04, metalness: 0.5 }));
      lente.rotation.x = (Math.PI / 2) * s; lente.scale.y = 0.75; lente.position.set(0, 0.096, 0.02 * s);
      const brillo = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); brillo.position.set(0.006, 0.103, 0.031 * s);
      camara360.add(anillo, lente, brillo);
    }
    const luz = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff4040 })); luz.position.set(0, 0.035, 0.0145);
    camara360.add(luz);
    camara360.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
    camara360.position.set(0, 0.214, -0.01);
    casco.add(camara360);
  }

  return { raiz, huesos: H, cara, accesorios: { tablet, camara360 }, ponerPantalla };
}
