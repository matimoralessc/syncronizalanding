// El visor de fotos 360 de la sección Syncroniza 360 (Syncroniza360.jsx).
//
// Una esfera con la foto equirectangular por dentro y la cámara al centro: se
// mira arrastrando (con inercia) y la rueda acerca. El rumbo (yaw) va como en
// el visor del Recorrido 360 de Syncroniza: 0 es el centro de la foto y crece a
// la derecha; así las flechas entre puntos salen del mismo cálculo sobre la
// planta (atan2(dx, -dy), con la planta en metros).
//
// «Comparar» dibuja dos semanas del mismo punto con la misma cámara, una a cada
// lado de un divisor que se arrastra.
import * as THREE from 'three';

const RADIO = 50;

export class Visor360 {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.camara = new THREE.PerspectiveCamera(75, 1, 0.1, 200);
    this.escenaA = new THREE.Scene();
    this.escenaB = new THREE.Scene();
    this.esferaA = this.#esfera(this.escenaA);
    this.esferaB = this.#esfera(this.escenaB);
    this.cargador = new THREE.TextureLoader();
    this.texturas = new Map();
    this.yaw = 0;
    this.pitch = 0;
    this.vYaw = 0;
    this.fov = 75;
    this.division = null; // 0..1: con comparar, dónde está el divisor
    this.alMover = null;
    this.cuadro = 0;
    this.#controles();
    this.medir();
    this.tamano = new ResizeObserver(() => this.medir());
    this.tamano.observe(canvas);
  }

  #esfera(escena) {
    const g = new THREE.SphereGeometry(RADIO, 64, 32);
    g.scale(-1, 1, 1); // se ve desde adentro
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x111111 }));
    // El centro de la foto (u = 0,5) queda hacia −z, donde mira la cámara con yaw 0.
    m.rotation.y = -Math.PI / 2;
    escena.add(m);
    return m;
  }

  /** La textura de una foto (una vez por url). */
  textura(url) {
    let p = this.texturas.get(url);
    if (!p) {
      p = new Promise((ok, mal) => this.cargador.load(url, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
        ok(t);
      }, undefined, mal));
      this.texturas.set(url, p);
    }
    return p;
  }

  /**
   * `reflejar`: la foto se ve en espejo (los deptos «espejo» usan las fotos de
   * su tipología reflejadas, como en la plataforma). Se refleja la esfera en z,
   * que deja fijo el centro de la foto.
   */
  async mostrar(url, { yaw, comparar, reflejar = false } = {}) {
    const [a, b] = await Promise.all([this.textura(url), comparar ? this.textura(comparar) : null]);
    this.esferaA.scale.z = this.esferaB.scale.z = reflejar ? -1 : 1;
    this.esferaA.material.map = a; this.esferaA.material.color.set(0xffffff); this.esferaA.material.needsUpdate = true;
    if (b) { this.esferaB.material.map = b; this.esferaB.material.color.set(0xffffff); this.esferaB.material.needsUpdate = true; }
    if (yaw !== undefined) { this.yaw = yaw; this.pitch = -0.05; this.vYaw = 0; }
    this.pedir();
  }

  /** La cortina de comparar: dónde va el divisor (0..1) o null para una sola foto. */
  cortina(x) { this.division = x; this.pedir(); }

  /** Para que otros (precarga de los vecinos) bajen sin mostrar. */
  precargar(url) { this.textura(url).catch(() => {}); }

  medir() {
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camara.aspect = w / h;
    this.camara.updateProjectionMatrix();
    this.pedir();
  }

  #mirar() {
    const c = Math.cos(this.pitch);
    this.camara.fov = this.fov;
    this.camara.updateProjectionMatrix();
    this.camara.lookAt(Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c);
  }

  /** Dónde cae en el canvas una dirección (yaw, pitch), en pixeles CSS; null si queda detrás. */
  proyectar(yaw, pitch) {
    const c = Math.cos(pitch);
    const v = new THREE.Vector3(Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c).multiplyScalar(10);
    v.project(this.camara);
    if (v.z > 1 || v.z < -1) return null;
    return { x: (v.x + 1) / 2 * this.canvas.clientWidth, y: (1 - v.y) / 2 * this.canvas.clientHeight };
  }

  pedir() {
    if (this.cuadro) return;
    this.cuadro = requestAnimationFrame(() => {
      this.cuadro = 0;
      // Inercia al soltar.
      if (!this.arrastrando && Math.abs(this.vYaw) > 0.0004) {
        this.yaw += this.vYaw;
        this.vYaw *= 0.92;
        this.pedir();
      }
      this.#mirar();
      const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
      const r = this.renderer;
      if (this.division === null) {
        r.setScissorTest(false);
        r.setViewport(0, 0, w, h);
        r.render(this.escenaA, this.camara);
      } else {
        const x = Math.round(w * this.division);
        r.setScissorTest(true);
        r.setViewport(0, 0, w, h);
        r.setScissor(0, 0, x, h); r.render(this.escenaA, this.camara);
        r.setScissor(x, 0, w - x, h); r.render(this.escenaB, this.camara);
        r.setScissorTest(false);
      }
      this.alMover?.();
    });
  }

  #controles() {
    const c = this.canvas;
    let x0 = 0, y0 = 0, t0 = 0;
    c.style.touchAction = 'none';
    c.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.arrastrando = true; this.vYaw = 0;
      x0 = e.clientX; y0 = e.clientY; t0 = performance.now();
      c.setPointerCapture(e.pointerId);
      c.style.cursor = 'grabbing';
    });
    c.addEventListener('pointermove', (e) => {
      if (!this.arrastrando) return;
      const k = (this.fov / 75) * 0.0042;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = e.clientX; y0 = e.clientY;
      this.yaw -= dx * k;
      this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch + dy * k));
      const ahora = performance.now();
      this.vYaw = (-dx * k) / Math.max(1, (ahora - t0) / 16);
      t0 = ahora;
      this.pedir();
    });
    const soltar = () => { this.arrastrando = false; c.style.cursor = 'grab'; this.pedir(); };
    c.addEventListener('pointerup', soltar);
    c.addEventListener('pointercancel', soltar);
    c.style.cursor = 'grab';
    c.addEventListener('wheel', (e) => {
      // Solo acerca con Ctrl/⌘ o en un trackpad con pellizco: la rueda sola sigue bajando la página.
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      this.fov = Math.max(40, Math.min(90, this.fov + e.deltaY * 0.05));
      this.pedir();
    }, { passive: false });
  }

  destruir() {
    cancelAnimationFrame(this.cuadro);
    this.tamano.disconnect();
    for (const p of this.texturas.values()) p.then((t) => t.dispose()).catch(() => {});
    this.renderer.dispose();
  }
}
