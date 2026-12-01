/**
 * escenario.ts — El Agente Syncroniza en 3D en la landing, parado sobre el
 * teléfono del chat (Agente.jsx). Es el mismo agente del visor 4D
 * (modelo.ts, cara.ts y animar.ts copiados de s4d/viewer-toc/src/agente).
 *
 *  - Al aparecer la sección saluda; quieto respira y mira hacia el mouse.
 *  - Mientras «escribe» mira la tablet, con la pantalla del tema preguntado.
 *  - Al responder la muestra a la cámara y después explica con la mano.
 *
 * Dibuja sólo mientras se ve en pantalla.
 */
import * as THREE from "three";
import { crearAgente, type Agente, type Pantalla } from "./modelo";
import { Animador, type Gesto } from "./animar";

/** Alto del agente en unidades del modelo (casco incluido). */
const ALTO = 1.02;

export class AgenteEnPagina {
  private renderer: THREE.WebGLRenderer;
  private escena = new THREE.Scene();
  private camara = new THREE.PerspectiveCamera(22, 1, 0.1, 20);
  private animador: Animador;
  private cuadro = 0;
  private anterior = 0;
  private visible = false;
  /** Hacia dónde mira la cabeza (−1 a 1), siguiendo al mouse. */
  private mirada = new THREE.Vector2();
  private miradaQuiere = new THREE.Vector2();
  private hasta = 0;
  private despues: Gesto = "reposo";
  private reloj = 0;
  private observador: IntersectionObserver;
  private tamano: ResizeObserver;
  private yaSaludo = false;

  static async crear(canvas: HTMLCanvasElement): Promise<AgenteEnPagina> {
    return new AgenteEnPagina(canvas, await crearAgente("normal"));
  }

  private constructor(private canvas: HTMLCanvasElement, private agente: Agente) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setClearColor(0x000000, 0);
    this.escena.add(new THREE.HemisphereLight(0xffffff, 0x6b7a90, 1.5));
    const sol = new THREE.DirectionalLight(0xffffff, 2);
    sol.position.set(1.2, 3, 2.6);
    this.escena.add(sol);
    // Un contraluz celeste de la marca: lo separa del fondo negro.
    const borde = new THREE.DirectionalLight(0x7cc4ff, 1.4);
    borde.position.set(-2, 1.5, -2);
    this.escena.add(borde);
    agente.raiz.rotation.y = 0.32;
    agente.raiz.traverse((m) => { m.frustumCulled = false; });
    this.escena.add(agente.raiz);
    this.animador = new Animador(agente);
    this.medir();

    this.observador = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible && !this.yaSaludo && e.intersectionRatio > 0.6) { this.yaSaludo = true; this.gesto("saludar", 2.6); }
      this.seguir();
    }, { threshold: [0, 0.6] });
    this.observador.observe(canvas);
    window.addEventListener("pointermove", this.alMouse, { passive: true });
    this.tamano = new ResizeObserver(() => { this.medir(); if (this.visible) this.renderer.render(this.escena, this.camara); });
    this.tamano.observe(canvas);
    document.addEventListener("visibilitychange", this.alVer);
  }

  private alVer = () => this.seguir();

  private alMouse = (ev: PointerEvent) => {
    const r = this.canvas.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.25;
    this.miradaQuiere.set(
      THREE.MathUtils.clamp((ev.clientX - cx) / 500, -1, 1),
      THREE.MathUtils.clamp((ev.clientY - cy) / 400, -1, 1),
    );
  };

  private medir = () => {
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camara.aspect = w / h;
    // De cuerpo entero, los pies abajo del cuadro (pisa el borde del teléfono).
    const dist = (ALTO * 0.6) / Math.tan(THREE.MathUtils.degToRad(this.camara.fov / 2));
    this.camara.position.set(0, ALTO * 0.56, dist);
    this.camara.lookAt(0, ALTO * 0.52, 0);
    this.camara.updateProjectionMatrix();
  };

  /** Un gesto durante `segundos` (0 = queda así) y después `luego`. */
  gesto(g: Gesto, segundos = 0, luego: Gesto = "reposo"): void {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches && g !== "reposo") return;
    this.animador.poner(g);
    this.hasta = segundos ? this.reloj + segundos : 0;
    this.despues = luego;
    this.seguir();
  }

  /** Un gesto con la tablet en esa pantalla (las capacidades de la sección). */
  actuar(g: Gesto, pantalla?: Pantalla, segundos = 0, luego: Gesto = "reposo"): void {
    if (pantalla) this.agente.ponerPantalla(pantalla);
    this.gesto(g, segundos, luego);
  }

  /** Pensando: mira la tablet con esa pantalla. */
  pensar(pantalla: Pantalla): void {
    this.agente.ponerPantalla(pantalla);
    this.gesto("tablet");
  }

  /** Respondió: muestra la tablet a la cámara y después explica. */
  responder(): void {
    this.gesto("mostrar", 2.6, "hablar");
    window.setTimeout(() => { if (this.animador.actual === "hablar") this.gesto("reposo"); }, 5200);
  }

  private seguir(): void {
    if (this.cuadro || !this.visible || document.hidden) return;
    this.anterior = performance.now();
    const bucle = (ahora: number) => {
      this.cuadro = 0;
      if (!this.visible || document.hidden) return;
      const dt = Math.min(0.06, (ahora - this.anterior) / 1000);
      this.anterior = ahora;
      this.paso(dt);
      this.renderer.render(this.escena, this.camara);
      this.cuadro = requestAnimationFrame(bucle);
    };
    this.cuadro = requestAnimationFrame(bucle);
  }

  private paso(dt: number): void {
    this.reloj += dt;
    if (this.hasta && this.reloj > this.hasta) { this.hasta = 0; this.animador.poner(this.despues); }
    this.animador.paso(dt);
    // La cabeza sigue al mouse encima del gesto (suave, sin quebrarle el cuello).
    this.mirada.lerp(this.miradaQuiere, Math.min(1, dt * 4));
    const cabeza = this.agente.huesos.cabeza;
    const atento = this.animador.actual === "tablet" ? 0.25 : 1;
    cabeza.rotation.y += this.mirada.x * 0.55 * atento;
    cabeza.rotation.x += this.mirada.y * 0.3 * atento;
  }

  destruir(): void {
    cancelAnimationFrame(this.cuadro);
    this.observador.disconnect();
    window.removeEventListener("pointermove", this.alMouse);
    this.tamano.disconnect();
    document.removeEventListener("visibilitychange", this.alVer);
    this.renderer.dispose();
  }
}
