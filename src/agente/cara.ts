/**
 * cara.ts — La pantalla del visor: ojos y boca hechos de puntos de luz, como en
 * la lámina («^ ^» sonriente). Se dibuja en un canvas que es la textura emisiva
 * del visor, así las expresiones son infinitas y la boca puede moverse al hablar.
 *
 * Coordenadas del canvas: 0–1 en ambos ejes, (0,0) arriba a la izquierda. El
 * visor es una esfera recortada, así que la cara vive en el centro del canvas.
 */
import * as THREE from "three";

export type Expresion = "feliz" | "neutro" | "sorpresa" | "pensando" | "guino" | "cerrados";

export interface EstadoCara {
  expresion: Expresion;
  /** 0 abierto … 1 cerrado (parpadeo). */
  parpadeo: number;
  /** 0 cerrada … 1 abierta (al hablar). */
  boca: number;
  /** Hacia dónde mira, -1…1 en cada eje. */
  mirada: { x: number; y: number };
}

const CELESTE = "#37B6FF";
const BRILLO = "rgba(55,182,255,0.55)";

export class Cara {
  readonly canvas = document.createElement("canvas");
  readonly textura: THREE.CanvasTexture;
  private ctx: CanvasRenderingContext2D;
  estado: EstadoCara = { expresion: "feliz", parpadeo: 0, boca: 0, mirada: { x: 0, y: 0 } };

  constructor(lado = 512) {
    this.canvas.width = this.canvas.height = lado;
    this.ctx = this.canvas.getContext("2d")!;
    this.textura = new THREE.CanvasTexture(this.canvas);
    this.textura.colorSpace = THREE.SRGBColorSpace;
    this.dibujar();
  }

  /** Un punto de luz (LED) con su halo. */
  private led(x: number, y: number, r: number, alfa = 1): void {
    const c = this.ctx, L = this.canvas.width;
    c.globalAlpha = alfa;
    c.fillStyle = CELESTE;
    c.beginPath(); c.arc(x * L, y * L, r * L, 0, Math.PI * 2); c.fill();
  }

  /** Puntos a lo largo de una curva paramétrica (t de 0 a 1), en 2 filas como la lámina. */
  private trazo(f: (t: number) => [number, number], n: number, grosor = 2, paso = 0.011): void {
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const [x, y] = f(t);
      // normal aproximada para la segunda fila
      const [x2, y2] = f(Math.min(1, t + 0.01));
      const nx = -(y2 - y), ny = x2 - x, l = Math.hypot(nx, ny) || 1;
      for (let k = 0; k < grosor; k++) this.led(x + (nx / l) * paso * k, y + (ny / l) * paso * k, 0.0068);
    }
  }

  dibujar(): void {
    const c = this.ctx, L = this.canvas.width, e = this.estado;
    c.globalAlpha = 1;
    // Fondo del visor: negro azulado con un degradé suave.
    const g = c.createRadialGradient(L * 0.5, L * 0.45, L * 0.05, L * 0.5, L * 0.5, L * 0.6);
    g.addColorStop(0, "#0a1020"); g.addColorStop(1, "#02040a");
    c.fillStyle = g; c.fillRect(0, 0, L, L);

    c.shadowColor = BRILLO; c.shadowBlur = L * 0.04;
    c.save(); c.translate(L * 0.5, L * 0.5); c.scale(1.9, 1.9); c.translate(-L * 0.5, -L * 0.455);
    const mx = e.mirada.x * 0.03, my = e.mirada.y * 0.025;
    const cerr = Math.max(e.parpadeo, e.expresion === "cerrados" ? 1 : 0);
    for (const lado of [-1, 1]) {
      const cx = 0.5 + lado * 0.155 + mx, cy = 0.46 + my;
      const guino = e.expresion === "guino" && lado === 1;
      if (cerr > 0.6 || guino) {
        // ojo cerrado: una línea curva hacia abajo
        this.trazo((t) => [cx - 0.07 + t * 0.14, cy + 0.01 + Math.sin(t * Math.PI) * 0.012], 12);
      } else if (e.expresion === "feliz") {
        // arco «^» sonriente (como la lámina), aplastado al parpadear
        const h = 0.075 * (1 - cerr);
        this.trazo((t) => [cx - 0.075 + t * 0.15, cy + 0.02 - Math.sin(t * Math.PI) * h], 18, 3);
      } else if (e.expresion === "sorpresa") {
        this.trazo((t) => [cx + Math.cos(t * Math.PI * 2) * 0.05, cy + Math.sin(t * Math.PI * 2) * 0.06 * (1 - cerr)], 22, 2);
      } else {
        // neutro / pensando: óvalo relleno de puntos
        const alto = 0.055 * (1 - cerr) + 0.008;
        for (let yy = -alto; yy <= alto; yy += 0.016)
          for (let xx = -0.035; xx <= 0.035; xx += 0.016)
            if ((xx * xx) / 0.0013 + (yy * yy) / (alto * alto) <= 1) this.led(cx + xx, cy + yy, 0.0062);
      }
    }
    // Mejillas: dos filas de puntos tenues bajo los ojos (como la lámina).
    if (e.expresion === "feliz" || e.expresion === "guino")
      for (const lado of [-1, 1])
        for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) this.led(0.5 + lado * 0.2 + (k - 1.5) * 0.014, 0.545 + j * 0.014, 0.005, 0.5);
    // Boca
    const bx = 0.5 + mx * 0.6, by = 0.6 + my * 0.5;
    if (e.boca > 0.05) {
      const ab = 0.015 + e.boca * 0.05;
      this.trazo((t) => [bx + Math.cos(t * Math.PI * 2) * 0.045, by + Math.sin(t * Math.PI * 2) * ab], 24, 2);
    } else if (e.expresion === "sorpresa") {
      this.trazo((t) => [bx + Math.cos(t * Math.PI * 2) * 0.022, by + Math.sin(t * Math.PI * 2) * 0.026], 14, 2);
    } else if (e.expresion === "pensando") {
      this.trazo((t) => [bx - 0.04 + t * 0.08, by + t * 0.012], 9, 2);
    } else {
      // sonrisa: arco hacia abajo
      this.trazo((t) => [bx - 0.05 + t * 0.1, by - 0.008 + Math.sin(t * Math.PI) * 0.028], 14, 2);
    }
    c.restore();
    c.shadowBlur = 0; c.globalAlpha = 1;
    this.textura.needsUpdate = true;
  }
}
