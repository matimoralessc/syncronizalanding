import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Revelar from './Revelar.jsx';
import demo from './demo360.json';

// Syncroniza 360 (dic-2026): la demo del Recorrido 360 de Syncroniza puesta en
// la página, sin sesión. Es un depto Tipo 1 de la demo de Panorámica con sus 18
// puntos y 8 semanas: fotos 360 renderizadas (no son fotos de la obra), bajadas
// del recorrido de la plataforma y reducidas a 2048 px (public/360).
//
// Como en la plataforma: se mira arrastrando, las flechas del suelo llevan al
// punto vecino (su rumbo sale de la planta), la barra de semanas vuelve atrás
// en el tiempo y «Comparar» pone dos semanas lado a lado. En la planta, el
// agente se arrastra a un punto y cae ahí.

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
const fechaCorta = (s) => { const [, m, d] = s.split('-').map(Number); return `${d}-${MESES[m - 1]}`; };
const url = (punto, semana) => `/360/pano/${punto}/${semana}.webp`;
const AGENTE = '/agente-syncroniza-3d.webp';
const INICIO = 'P1';

const porCodigo = new Map(demo.puntos.map((p) => [p.codigo, p]));
const vecinosDe = new Map();
for (const [a, b] of demo.vecinos) {
  if (!vecinosDe.has(a)) vecinosDe.set(a, []);
  if (!vecinosDe.has(b)) vecinosDe.set(b, []);
  vecinosDe.get(a).push(b);
  vecinosDe.get(b).push(a);
}
/** Rumbo de a hacia b sobre la planta, en el yaw del visor (como el Recorrido 360). */
const rumbo = (a, b) => Math.atan2((b.x - a.x) * demo.ancho_m, -((b.y - a.y) * demo.alto_m));
/** La foto de ese punto en esa semana, o la última anterior que tenga. */
const semanaConFoto = (p, semana) => [...p.semanas].reverse().find((s) => s <= semana) ?? p.semanas[0];

export default function Syncroniza360() {
  const lienzo = useRef(null);
  const visor = useRef(null);
  const plantaRef = useRef(null);
  const [listo, setListo] = useState(false);
  const [punto, setPunto] = useState(INICIO);
  const [semana, setSemana] = useState(demo.semanas[demo.semanas.length - 1]);
  const [comparar, setComparar] = useState(false);
  const [division, setDivision] = useState(0.5);
  // El visor en el estado (no en un ref) para leerlo al dibujar; `vista` cambia
  // cada vez que la cámara se mueve y así las flechas y el cono la siguen.
  const [inst, setInst] = useState(null);
  const [vista, setVista] = useState(0);
  const [cae, setCae] = useState(null);
  const [arrastre, setArrastre] = useState(null);
  const [cerca, setCerca] = useState(null);

  const p = porCodigo.get(punto);
  const semanaA = comparar ? demo.semanas[0] : semana;
  const fotoA = semanaConFoto(p, semanaA);
  const fotoB = semanaConFoto(p, semana);
  const vecinos = useMemo(() => (vecinosDe.get(punto) ?? []).map((c) => porCodigo.get(c)), [punto]);

  // El visor (three) se baja cuando la sección se acerca.
  useEffect(() => {
    let vivo = true, v = null;
    const o = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      const { Visor360 } = await import('./visor360.js');
      if (!vivo || !lienzo.current) return;
      v = new Visor360(lienzo.current);
      v.alMover = () => setVista(v.yaw);
      visor.current = v;
      setInst(v);
      const primero = vecinosDe.get(INICIO)?.[0];
      await v.mostrar(url(INICIO, semanaConFoto(porCodigo.get(INICIO), demo.semanas.at(-1))), { yaw: primero ? rumbo(porCodigo.get(INICIO), porCodigo.get(primero)) : 0 });
      if (vivo) setListo(true);
    }, { rootMargin: '600px 0px' });
    if (lienzo.current) o.observe(lienzo.current);
    return () => { vivo = false; o.disconnect(); v?.destruir(); visor.current = null; };
  }, []);

  // Cambió el punto, la semana o el modo: la foto (y la de comparar).
  const irA = useCallback((codigo, desde) => {
    const destino = porCodigo.get(codigo);
    const yaw = desde ? rumbo(porCodigo.get(desde), destino) : undefined;
    setPunto(codigo);
    return yaw;
  }, []);
  const yawPendiente = useRef(undefined);
  useEffect(() => {
    const v = visor.current;
    if (!v) return;
    v.division = comparar ? division : null;
    void v.mostrar(url(punto, comparar ? fotoA : fotoB), { yaw: yawPendiente.current, comparar: comparar ? url(punto, fotoB) : undefined });
    yawPendiente.current = undefined;
    // Las fotos de los vecinos en la misma semana se bajan antes de que se pidan.
    for (const n of vecinos) v.precargar(url(n.codigo, semanaConFoto(n, semana)));
  }, [punto, semana, comparar, fotoA, fotoB, vecinos, division]);

  const caminar = (codigo) => { yawPendiente.current = irA(codigo, punto); };

  // ── El agente en la planta: se arrastra a un punto y cae ahí ─────────────
  const puntoBajo = (cx, cy) => {
    const r = plantaRef.current?.getBoundingClientRect();
    if (!r) return null;
    let mejor = null, d = 28;
    for (const q of demo.puntos) {
      const e = Math.hypot(r.left + q.x * r.width - cx, r.top + q.y * r.height - cy);
      if (e < d) { d = e; mejor = q.codigo; }
    }
    return mejor;
  };
  const soltarEn = (codigo) => {
    if (!codigo) return;
    yawPendiente.current = codigo === punto ? undefined : irA(codigo, punto);
    if (codigo === punto) setPunto(codigo);
    setCae(codigo);
    setTimeout(() => setCae(null), 900);
  };
  function bajar(ev) {
    if (ev.button !== 0) return;
    ev.preventDefault();
    setArrastre({ x: ev.clientX, y: ev.clientY });
    const mover = (e) => { setArrastre({ x: e.clientX, y: e.clientY }); setCerca(puntoBajo(e.clientX, e.clientY)); };
    const soltar = (e) => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      setArrastre(null); setCerca(null);
      soltarEn(puntoBajo(e.clientX, e.clientY));
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
  }

  // ── El divisor de comparar ───────────────────────────────────────────────
  function moverDivisor(ev) {
    ev.preventDefault();
    const r = lienzo.current.getBoundingClientRect();
    const mover = (e) => setDivision(Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / r.width)));
    const soltar = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
  }

  const yawActual = vista;

  return (
    <section id="syncroniza-360" aria-label="Syncroniza 360" className="border-t border-white/10 bg-negro">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-12 sm:py-28">
        <div className="max-w-3xl">
          <Revelar as="p" className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-iso-sky">Syncroniza 360</Revelar>
          <Revelar as="h2" retraso={80} className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
            La obra en 360°, semana a semana.
          </Revelar>
          <Revelar as="p" retraso={140} className="mt-5 max-w-2xl text-lg leading-relaxed text-white/60">
            Una foto 360 por punto de cada depto, todas las semanas. Se recorre como Street View y se vuelve atrás
            en el tiempo para ver cómo avanzan las terminaciones, recinto por recinto.
          </Revelar>
        </div>

        <div className="mt-12 grid items-start gap-5 lg:grid-cols-12">
          {/* El visor */}
          <div className="relative overflow-hidden rounded-[22px] border border-white/12 bg-carbon lg:col-span-8">
            <div className="relative aspect-[4/3] w-full sm:aspect-[16/10]">
              <canvas ref={lienzo} className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${listo ? 'opacity-100' : 'opacity-0'}`} aria-label={`Foto 360 de ${p.nombre}`} />
              {!listo && <p className="absolute inset-0 grid place-items-center font-mono text-xs uppercase tracking-[0.18em] text-texto-4">Cargando foto 360…</p>}

              {/* Cabecera */}
              <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-3">
                <p className="truncate rounded-xl bg-black/55 px-3 py-2 text-[13.5px] backdrop-blur-md">
                  <b className="font-semibold">{demo.nombre}</b> · {p.nombre}
                  <span className="text-white/55"> · semana del {fechaCorta(fotoB)}</span>
                </p>
              </div>

              {/* Flechas del suelo hacia los puntos vecinos */}
              {listo && !comparar && vecinos.map((n) => {
                const pos = inst?.proyectar(rumbo(p, n), -0.42);
                if (!pos) return null;
                return (
                  <button key={n.codigo} type="button" onClick={() => caminar(n.codigo)}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 text-center"
                    style={{ left: pos.x, top: pos.y }} aria-label={`Ir a ${n.nombre}`}>
                    <span className="mb-1.5 block whitespace-nowrap rounded-md bg-black/60 px-2 py-1 text-[12px] font-semibold opacity-90 backdrop-blur group-hover:opacity-100">{n.nombre}</span>
                    <span className="mx-auto grid h-9 w-14 place-items-center rounded-[50%] border-2 border-white/85 bg-white/15 shadow-lg backdrop-blur transition group-hover:scale-110 group-hover:bg-iso-sky/40" style={{ transform: 'perspective(120px) rotateX(55deg)' }}>
                      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 15l7-7 7 7" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                  </button>
                );
              })}

              {/* Comparar: el divisor y las dos fechas */}
              {comparar && (
                <>
                  <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white/90" style={{ left: `${division * 100}%` }}>
                    <button type="button" onPointerDown={moverDivisor} aria-label="Mover el divisor"
                      className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none place-items-center rounded-full bg-white text-black shadow-xl">
                      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                  </div>
                  <span className="pointer-events-none absolute bottom-16 left-3 rounded-lg bg-black/60 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] backdrop-blur">{fechaCorta(fotoA)}</span>
                  <span className="pointer-events-none absolute bottom-16 right-3 rounded-lg bg-black/60 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] backdrop-blur">{fechaCorta(fotoB)}</span>
                </>
              )}

              {/* La máquina del tiempo */}
              <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 overflow-x-auto rounded-xl bg-black/60 p-1.5 backdrop-blur-md sin-barra">
                {demo.semanas.map((s) => {
                  const hay = p.semanas.includes(s);
                  return (
                    <button key={s} type="button" onClick={() => setSemana(s)} disabled={!hay}
                      className={`shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-[12px] transition ${s === semana ? 'bg-iso-sky text-black' : hay ? 'text-white/80 hover:bg-white/10' : 'text-white/25 line-through'}`}>
                      {fechaCorta(s)}
                    </button>
                  );
                })}
                <span className="mx-1 h-5 w-px shrink-0 bg-white/15" />
                <button type="button" onClick={() => setComparar((c) => !c)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${comparar ? 'bg-white text-black' : 'text-white hover:bg-white/10'}`}>
                  Comparar
                </button>
              </div>
            </div>
          </div>

          {/* La planta del depto, con el agente */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="rounded-[22px] border border-white/12 bg-carbon p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-texto-3">{demo.nombre} · {demo.m2} m² · {demo.puntos.length} puntos</p>
              <div ref={plantaRef} className="relative mt-3 overflow-hidden rounded-xl bg-white" style={{ aspectRatio: `${demo.ancho_m} / ${demo.alto_m}` }}>
                <img src="/360/tipo-1.svg" alt={`Planta del ${demo.nombre}`} className="absolute inset-0 h-full w-full" draggable="false" />
                {/* El cono de lo que se mira, en el punto actual */}
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                  <g transform={`translate(${p.x * 100} ${p.y * 100})`}>
                    <path d="M0 0 L-7 -13 A15 15 0 0 1 7 -13 Z" fill="#37B6FF" opacity="0.35"
                      transform={`rotate(${(yawActual * 180) / Math.PI})`} vectorEffect="non-scaling-stroke" />
                  </g>
                </svg>
                {demo.puntos.map((q) => (
                  <button key={q.codigo} type="button" onClick={() => soltarEn(q.codigo)} aria-label={`Ir a ${q.nombre}`} title={q.nombre}
                    className={`absolute grid h-4 w-4 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white shadow transition ${q.codigo === punto ? 'scale-125 bg-[#0C699D]' : 'bg-[#2f6fe4] hover:scale-125'} ${cerca === q.codigo ? 'ring-4 ring-iso-sky/40' : ''}`}
                    style={{ left: `${q.x * 100}%`, top: `${q.y * 100}%` }} />
                ))}
                {cae && (
                  <img src={AGENTE} alt="" width={40} height={40} draggable="false"
                    className="agente-cae pointer-events-none absolute h-10 w-10 -translate-x-1/2 -translate-y-full"
                    style={{ left: `${porCodigo.get(cae).x * 100}%`, top: `${porCodigo.get(cae).y * 100}%` }} />
                )}
              </div>
              <div className="mt-4 flex items-center gap-3">
                <button type="button" onPointerDown={bajar} aria-label="Arrastrar al agente a un punto de la planta"
                  className={`h-12 w-12 shrink-0 cursor-grab touch-none overflow-hidden rounded-xl bg-[#142b49] ring-1 ring-iso-sky/40 ${arrastre ? 'opacity-30' : ''}`}>
                  <img src={AGENTE} alt="" width={48} height={48} draggable="false" className="pointer-events-none h-full w-full object-contain" />
                </button>
                <p className="text-[13px] leading-snug text-texto-2">
                  Arrastre al <b className="text-white">agente</b> a un punto azul de la planta, o toque el punto, para pararse ahí.
                </p>
              </div>
            </div>
            <ul className="grid gap-3 text-[14px] leading-relaxed text-white/55 sm:grid-cols-2 lg:grid-cols-1">
              <li className="border-t border-white/10 pt-3"><b className="font-semibold text-white">Puntos fijos.</b> Cada foto se toma desde la misma marca en el suelo: las semanas se comparan sin adivinar.</li>
              <li className="border-t border-white/10 pt-3"><b className="font-semibold text-white">Desde el 4D.</b> El mismo recorrido se abre desde el modelo, soltando al agente en el piso.</li>
            </ul>
          </div>
        </div>
        <p className="mt-6 text-right font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">Demostración con fotos 360 renderizadas</p>
      </div>
      {arrastre && (
        <img src={AGENTE} alt="" width={56} height={56} draggable="false"
          className="pointer-events-none fixed z-[70] h-14 w-14 -translate-x-1/2 -translate-y-[90%] drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]"
          style={{ left: arrastre.x, top: arrastre.y }} />
      )}
    </section>
  );
}
