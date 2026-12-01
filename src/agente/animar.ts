/**
 * animar.ts — Los gestos del agente, hechos a mano en código (sin Mixamo):
 * cada gesto es una función del tiempo que fija la rotación de los huesos.
 * Entre un gesto y otro se mezcla suavemente (las poses se interpolan), y
 * encima de todo corren la respiración y el parpadeo, para que nunca se vea
 * congelado.
 *
 * Ejes (pose T de descanso): brazo izquierdo hacia +X, derecho hacia −X, piernas
 * hacia −Y, el personaje mira a +Z.
 */
import * as THREE from "three";
import type { Agente, Huesos } from "./modelo";
import type { Expresion } from "./cara";

export type Gesto = "poseT" | "reposo" | "caminar" | "saludar" | "senalar" | "celebrar" | "tablet" | "mostrar" | "hablar" | "colgar";

type Rot = [number, number, number];
/** tablet: dónde va la tablet respecto del pecho (x, y, z, inclinación). */
type Pose = Partial<Record<keyof Huesos, Rot>> & { alto?: number; avance?: number; tablet?: [number, number, number, number] };

const ABAJO = 1.22; // cuánto bajan los brazos desde la T al costado

function reposo(t: number): Pose {
  const resp = Math.sin(t * 1.6) * 0.02;
  return {
    hombroI: [0.05, 0, -ABAJO], hombroD: [0.05, 0, ABAJO],
    antebrazoI: [0, -0.25, 0], antebrazoD: [0, 0.25, 0],
    pecho: [resp, 0, 0], cabeza: [Math.sin(t * 0.7) * 0.04, Math.sin(t * 0.43) * 0.18, 0],
  };
}

function caminar(t: number): Pose {
  const f = t * 6.2; // ~1 paso cada medio segundo
  const s = Math.sin(f), c = Math.cos(f);
  return {
    musloI: [-s * 0.55, 0, 0], musloD: [s * 0.55, 0, 0],
    piernaI: [Math.max(0, Math.sin(f + 1.2)) * 0.9, 0, 0], piernaD: [Math.max(0, Math.sin(f + Math.PI + 1.2)) * 0.9, 0, 0],
    pieI: [s * 0.25, 0, 0], pieD: [-s * 0.25, 0, 0],
    hombroI: [s * 0.55, 0, -ABAJO], hombroD: [-s * 0.55, 0, ABAJO],
    antebrazoI: [0, -0.5, 0], antebrazoD: [0, 0.5, 0],
    raiz: [0.06, s * 0.08, c * 0.03], columna: [0, -s * 0.1, 0],
    cabeza: [0.03, s * 0.05, 0],
    alto: Math.abs(c) * 0.018, avance: 1,
  };
}

function saludar(t: number): Pose {
  // Brazo arriba y hacia afuera, palma al frente; la ola sale del codo y la muñeca.
  const ola = Math.sin(t * 8.5);
  return {
    ...reposo(t),
    hombroD: [0.1, 0.3, -0.55], antebrazoD: [0, 0.1, -0.72 + ola * 0.3], manoD: [-1.45, 0, ola * 0.25], brazoD: [-0.5, 0, 0],
    hombroI: [0.05, 0, -ABAJO + 0.08],
    cabeza: [0.02, -0.18, 0.14], pecho: [0, -0.1, 0.07], columna: [0, 0, 0.04],
  };
}

function senalar(t: number): Pose {
  return {
    ...reposo(t),
    hombroD: [0, 1.25, -0.15], antebrazoD: [0, 0.1, 0], manoD: [0, 0, 0.1],
    pecho: [0, 0.25, 0], cabeza: [0, 0.35, 0],
  };
}

function celebrar(t: number): Pose {
  const salto = Math.max(0, Math.sin(t * 7));
  return {
    hombroI: [0, 0, 1.05 + Math.sin(t * 14) * 0.08], hombroD: [0, 0, -1.05 - Math.sin(t * 14) * 0.08],
    antebrazoI: [0, 0, 0.35], antebrazoD: [0, 0, -0.35],
    musloI: [-salto * 0.5, 0, 0.05], musloD: [-salto * 0.5, 0, -0.05], piernaI: [salto * 1.0, 0, 0], piernaD: [salto * 1.0, 0, 0],
    cabeza: [-0.15, 0, 0], alto: salto * 0.09,
  };
}

// Brazos para sostener la tablet: los calcula el Animador con IK al partir.
const BRAZOS_TABLET: Record<"tablet" | "mostrar", Pose> = { tablet: {}, mostrar: {} };
const TABLET = {
  /** Mirándola: casi horizontal, la pantalla hacia arriba (y un poco a la cámara). */
  tablet: { donde: [0, -0.07, 0.215, -1.2] as [number, number, number, number], pecho: [0.1, 0, 0] as Rot, columna: [0.04, 0, 0] as Rot },
  /** Mostrándola: casi vertical, la pantalla hacia la cámara. */
  mostrar: { donde: [0, -0.035, 0.235, -0.22] as [number, number, number, number], pecho: [-0.02, 0, 0] as Rot, columna: [0, 0, 0] as Rot },
};

function tablet(t: number): Pose {
  const r = reposo(t);
  return {
    ...r, ...BRAZOS_TABLET.tablet,
    pecho: [TABLET.tablet.pecho[0] + r.pecho![0], 0, 0], columna: TABLET.tablet.columna,
    cabeza: [0.5, Math.sin(t * 0.6) * 0.05, 0], tablet: TABLET.tablet.donde,
  };
}

function mostrar(t: number): Pose {
  const r = reposo(t);
  return {
    ...r, ...BRAZOS_TABLET.mostrar,
    pecho: [TABLET.mostrar.pecho[0] + r.pecho![0], 0, 0],
    cabeza: [0.12, 0.1, -0.12 + Math.sin(t * 1.3) * 0.03], tablet: TABLET.mostrar.donde,
  };
}

function hablar(t: number): Pose {
  // Explica: la mano derecha acompaña, la cabeza asiente un poco.
  const g = Math.sin(t * 3.1), h = Math.sin(t * 2.3 + 1);
  return {
    ...reposo(t),
    hombroD: [-0.25 + g * 0.12, 0.35, 0.75 + h * 0.1], antebrazoD: [0, 1.0 + g * 0.25, -0.2], manoD: [0, 0, g * 0.3],
    hombroI: [-0.1, -0.2, -1.0], antebrazoI: [0, -0.6 + h * 0.15, 0],
    cabeza: [Math.sin(t * 4.2) * 0.06, 0.1, Math.sin(t * 1.7) * 0.05],
  };
}

function colgar(t: number): Pose {
  // Levantado del casco (el Recorrido lo arrastra): brazos abiertos hacia
  // arriba, piernas sueltas que patalean despacio.
  const p = Math.sin(t * 5.2), q = Math.sin(t * 5.2 + 1.9);
  return {
    hombroI: [0.1, 0, 0.75 + p * 0.12], hombroD: [0.1, 0, -0.75 - q * 0.12],
    antebrazoI: [0, 0, 0.4 + q * 0.2], antebrazoD: [0, 0, -0.4 - p * 0.2],
    musloI: [p * 0.32, 0, 0.07], musloD: [-p * 0.32, 0, -0.07],
    piernaI: [0.35 + Math.max(0, q) * 0.45, 0, 0], piernaD: [0.35 + Math.max(0, -q) * 0.45, 0, 0],
    pieI: [0.35, 0, 0], pieD: [0.35, 0, 0],
    pecho: [-0.06, 0, 0], cabeza: [-0.12, Math.sin(t * 1.4) * 0.16, 0],
  };
}

const GESTOS: Record<Gesto, (t: number) => Pose> = {
  poseT: () => ({}), reposo, caminar, saludar, senalar, celebrar, tablet, mostrar, hablar, colgar,
};
const EXPRESION: Partial<Record<Gesto, Expresion>> = { colgar: "sorpresa", celebrar: "feliz", senalar: "neutro", tablet: "pensando", mostrar: "feliz", hablar: "feliz", saludar: "feliz" };

/**
 * IK de brazo por descenso de coordenadas: busca las rotaciones del hombro y
 * el codo que dejan la muñeca en `objetivo` (mundo). Es lento para correr cada
 * cuadro, pero sirve de sobra para calcular una pose una vez.
 */
function alcanzar(H: Huesos, lado: "I" | "D", objetivo: THREE.Vector3, semilla: { hombro: Rot; codo: Rot }): { hombro: Rot; codo: Rot } {
  const s = lado === "I" ? 1 : -1;
  const hombro = H[`hombro${lado}`], codo = H[`antebrazo${lado}`], mano = H[`mano${lado}`];
  const v = [...semilla.hombro, semilla.codo[1]];
  const pos = new THREE.Vector3();
  const error = () => {
    hombro.rotation.set(v[0], v[1], v[2]); codo.rotation.set(0, v[3], 0);
    hombro.updateMatrixWorld(true); mano.getWorldPosition(pos);
    // el codo solo se dobla hacia adelante; castigo si se pasa al revés
    const malCodo = Math.max(0, v[3] * s);
    return pos.distanceToSquared(objetivo) + malCodo * 0.05;
  };
  let mejor = error();
  for (let paso = 0.3; paso > 0.0005; paso *= 0.6)
    for (let it = 0; it < 30; it++) {
      let mejoro = false;
      for (let k = 0; k < 4; k++)
        for (const d of [paso, -paso]) {
          v[k] += d; const e = error();
          if (e < mejor) { mejor = e; mejoro = true; } else v[k] -= d;
        }
      if (!mejoro) break;
    }
  error();
  return { hombro: [v[0], v[1], v[2]], codo: [0, v[3], 0] };
}

export class Animador {
  private gesto: Gesto = "reposo";
  private previa: Pose = {};
  private mezcla = 1;
  private t = 0;
  private proximoParpadeo = 2;
  private parpadeo = 0;
  /** Lo que avanzó caminando (para que el que lo usa lo mueva por la obra). */
  avance = 0;
  /** Con voz de verdad, la apertura de la boca la da su volumen (voz.ts); null = la del gesto. */
  bocaExterna: number | null = null;

  constructor(private a: Agente) {
    this.calcularTablet();
  }

  /** Pone el cuerpo en la pose de cada gesto con tablet y resuelve los brazos hasta los bordes. */
  private calcularTablet(): void {
    const H = this.a.huesos, tab = this.a.accesorios.tablet;
    for (const g of ["tablet", "mostrar"] as const) {
      for (const b of Object.values(H)) b.rotation.set(0, 0, 0);
      H.pecho.rotation.set(...TABLET[g].pecho); H.columna.rotation.set(...TABLET[g].columna);
      const [x, y, z, inc] = TABLET[g].donde;
      tab.position.set(x, y, z); tab.rotation.set(inc, 0, 0);
      this.a.raiz.updateMatrixWorld(true);
      const pose: Pose = {};
      for (const lado of ["I", "D"] as const) {
        const s = lado === "I" ? 1 : -1;
        // Agarre por los cantos: la muñeca abajo al costado, el mitón sube por el
        // borde con la palma contra la tablet. Así no tapa la pantalla.
        const objetivo = tab.localToWorld(new THREE.Vector3(0.118 * s, -0.048, -0.004));
        const r = alcanzar(H, lado, objetivo, { hombro: [-0.3, 0.6 * -s, -0.9 * s], codo: [0, -1.4 * s, 0] });
        pose[`hombro${lado}`] = r.hombro; pose[`antebrazo${lado}`] = r.codo;
        // Orientación de la mano en ejes de la tablet. El mitón apunta a +X local
        // (en la derecha el guante está espejado y apunta a −X), la palma mira a −Y.
        const qt = tab.getWorldQuaternion(new THREE.Quaternion());
        const ex = new THREE.Vector3(1, 0, 0).applyQuaternion(qt), ey = new THREE.Vector3(0, 1, 0).applyQuaternion(qt), ez = new THREE.Vector3(0, 0, 1).applyQuaternion(qt);
        const X = ey.clone().multiplyScalar(s), Y = ex.clone().multiplyScalar(s), Z = new THREE.Vector3().crossVectors(X, Y);
        void ez;
        const deseada = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
        const padre = H[`antebrazo${lado}`].getWorldQuaternion(new THREE.Quaternion());
        const local = padre.invert().multiply(deseada);
        const e = new THREE.Euler().setFromQuaternion(local);
        pose[`mano${lado}`] = [e.x, e.y, e.z];
      }
      BRAZOS_TABLET[g] = pose;
    }
    for (const b of Object.values(H)) b.rotation.set(0, 0, 0);
  }

  get actual(): Gesto { return this.gesto; }

  /** Un parpadeo ya: quien dibuja a pedido (el 4D) lo usa para que quieto siga vivo. */
  parpadear(): void { this.parpadeo = 1; this.proximoParpadeo = 2 + Math.random() * 3; }

  poner(g: Gesto): void {
    if (g === this.gesto) return;
    this.previa = this.poseEn(this.gesto, this.t);
    this.gesto = g; this.mezcla = 0;
    this.a.accesorios.tablet.visible = g === "tablet" || g === "mostrar";
    this.a.cara.estado.expresion = EXPRESION[g] ?? "feliz";
  }

  private poseEn(g: Gesto, t: number): Pose { return GESTOS[g](t); }

  paso(dt: number): void {
    this.t += dt;
    this.mezcla = Math.min(1, this.mezcla + dt * 3.5);
    const k = THREE.MathUtils.smootherstep(this.mezcla, 0, 1);
    const p = this.poseEn(this.gesto, this.t);
    const H = this.a.huesos;
    for (const nombre of Object.keys(H) as (keyof Huesos)[]) {
      const a = this.previa[nombre] ?? [0, 0, 0], b = p[nombre] ?? [0, 0, 0];
      H[nombre].rotation.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
    }
    const alto = (this.previa.alto ?? 0) * (1 - k) + (p.alto ?? 0) * k;
    if (p.tablet) {
      const a = this.previa.tablet ?? p.tablet, b = p.tablet, tab = this.a.accesorios.tablet;
      tab.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
      tab.rotation.x = a[3] + (b[3] - a[3]) * k;
    }
    H.raiz.position.y = 0.4 + alto;
    if (p.avance) this.avance += dt * 0.55 * k;

    // Parpadeo cada 2–5 s y boca al hablar.
    const cara = this.a.cara;
    this.proximoParpadeo -= dt;
    if (this.proximoParpadeo <= 0) { this.parpadeo = 1; this.proximoParpadeo = 2 + Math.random() * 3; }
    this.parpadeo = Math.max(0, this.parpadeo - dt * 7);
    cara.estado.parpadeo = this.parpadeo > 0.5 ? 1 - (this.parpadeo - 0.5) * 2 : this.parpadeo * 2;
    cara.estado.boca = this.bocaExterna ?? (this.gesto === "hablar" ? Math.max(0, Math.sin(this.t * 13) * 0.6 + Math.sin(this.t * 7.3) * 0.4) : 0);
    cara.estado.mirada.x = Math.sin(this.t * 0.5) * 0.4;
    cara.dibujar();
  }
}
