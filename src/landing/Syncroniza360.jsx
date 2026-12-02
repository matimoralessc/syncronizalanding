import { useEffect, useMemo, useRef, useState } from 'react';
import Revelar from './Revelar.jsx';

// Syncroniza 360 (dic-2026): la demo del Recorrido 360 de Syncroniza puesta en
// la página, sin sesión. Es la demo de Panorámica entera: 4 edificios de 4
// pisos con 2 deptos por piso y 7 casas, 8 semanas de fotos 360 renderizadas
// (no son fotos de la obra), bajadas del recorrido de la plataforma y reducidas
// a 2048 px (public/360; los datos en public/360/demo.json, que se piden cuando
// la sección se acerca).
//
// Como en la plataforma: se mira arrastrando, las flechas del suelo llevan al
// punto vecino (su rumbo sale de la planta), los deptos «espejo» van con foto
// y planta reflejadas, la barra de semanas vuelve atrás en el tiempo y la
// cortina («Comparar») pone dos semanas lado a lado. Además se recorre el
// edificio: se elige otro depto, se sube o baja de piso y se pasa al vecino.
// En la planta, el agente se arrastra a un punto y cae ahí.

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
const fechaCorta = (s) => { const [, m, d] = s.split('-').map(Number); return `${d}-${MESES[m - 1]}`; };
const AGENTE = '/agente-syncroniza-3d.webp';
const RAD = Math.PI / 180;

/** Todos los lugares con su edificio, piso y posición, para moverse entre ellos. */
function indexar(demo) {
  const lugares = [];
  demo.edificios.forEach((e, ei) => e.pisos.forEach((p, pi) => p.deptos.forEach((d, di) => lugares.push({ ...d, edificio: e.nombre, ei, pi, di, piso: p.nombre }))));
  demo.casas.forEach((d, ci) => lugares.push({ ...d, edificio: 'Casas', ei: -1, pi: 0, di: ci, piso: null }));
  return { lugares, porId: new Map(lugares.map((l) => [l.id, l])) };
}

export default function Syncroniza360() {
  const seccion = useRef(null);
  const lienzo = useRef(null);
  const plantaRef = useRef(null);
  const [demo, setDemo] = useState(null);
  const [inst, setInst] = useState(null);
  const [vista, setVista] = useState(0);
  const [listo, setListo] = useState(false);
  const [lugarId, setLugarId] = useState('d-41A');
  const [punto, setPunto] = useState('P1');
  const [semana, setSemana] = useState(null);
  const [comparar, setComparar] = useState(false);
  const [division, setDivision] = useState(0.5);
  const [panel, setPanel] = useState('planta');
  const [cae, setCae] = useState(null);
  const [arrastre, setArrastre] = useState(null);
  const [cerca, setCerca] = useState(null);
  const yawPendiente = useRef(undefined);

  const idx = useMemo(() => (demo ? indexar(demo) : null), [demo]);
  const lugar = idx?.porId.get(lugarId);
  const pl = demo && lugar ? demo.plantillas[lugar.plantilla] : null;
  // Coordenadas de la planta del lugar (reflejadas si el depto es espejo).
  const puntos = useMemo(() => (pl ? pl.puntos.map((q) => ({ ...q, x: lugar.espejo ? 1 - q.x : q.x })) : []), [pl, lugar]);
  const porCodigo = useMemo(() => new Map(puntos.map((q) => [q.codigo, q])), [puntos]);
  const rumbo = (a, b) => Math.atan2((b.x - a.x) * pl.ancho_m, -((b.y - a.y) * pl.alto_m));
  const vecinos = useMemo(() => {
    if (!pl) return [];
    return pl.vecinos.flatMap(([a, b]) => (a === punto ? [b] : b === punto ? [a] : [])).map((c) => porCodigo.get(c)).filter(Boolean);
  }, [pl, punto, porCodigo]);

  /** La foto del lugar en ese punto y semana (o la última anterior que tenga). */
  const foto = (l, cod, s) => {
    const lista = l?.fotos?.[cod];
    if (!lista || !demo) return null;
    const i = demo.semanas.indexOf(s);
    for (let k = i; k >= 0; k--) if (lista[k]) return { archivo: lista[k], semana: demo.semanas[k] };
    const k = lista.findIndex(Boolean);
    return k >= 0 ? { archivo: lista[k], semana: demo.semanas[k] } : null;
  };
  const url = (f) => `/360/pano/${f.archivo}.webp`;
  const fotoB = lugar && semana ? foto(lugar, punto, semana) : null;
  const fotoA = lugar && demo ? foto(lugar, punto, demo.semanas[0]) : null;
  const yawInicial = (cod) => {
    const q = porCodigo.get(cod);
    if (q?.mirada !== undefined) return (lugar.espejo ? -q.mirada : q.mirada) * RAD;
    const n = pl?.vecinos.find(([a, b]) => a === cod || b === cod);
    const otro = n && porCodigo.get(n[0] === cod ? n[1] : n[0]);
    return q && otro ? rumbo(q, otro) : 0;
  };

  // Los datos y el visor (three) se bajan cuando la sección se acerca.
  useEffect(() => {
    let vivo = true, v = null;
    const o = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      const [datos, { Visor360 }] = await Promise.all([fetch('/360/demo.json').then((r) => r.json()), import('./visor360.js')]);
      if (!vivo || !lienzo.current) return;
      v = new Visor360(lienzo.current);
      v.alMover = () => setVista(v.yaw);
      setDemo(datos);
      setSemana(datos.semanas.at(-1));
      setInst(v);
    }, { rootMargin: '600px 0px' });
    if (seccion.current) o.observe(seccion.current);
    return () => { vivo = false; o.disconnect(); v?.destruir(); };
  }, []);

  // Cambió el lugar, el punto, la semana o la cortina: las fotos.
  useEffect(() => {
    if (!inst || !fotoB) return;
    inst.cortina(comparar ? division : null);
    const yaw = yawPendiente.current ?? (listo ? undefined : yawInicial(punto));
    yawPendiente.current = undefined;
    void inst.mostrar(url(comparar ? fotoA : fotoB), { yaw, comparar: comparar ? url(fotoB) : undefined, reflejar: lugar.reflejar })
      .then(() => setListo(true));
    for (const n of vecinos) { const f = foto(lugar, n.codigo, semana); if (f) inst.precargar(url(f)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inst, lugarId, punto, semana, comparar, division, fotoA?.archivo, fotoB?.archivo]);

  const caminar = (cod) => { yawPendiente.current = rumbo(porCodigo.get(punto), porCodigo.get(cod)); setPunto(cod); };

  /** Ir a otro lugar: al mismo punto si lo tiene (subir de piso no cambia de recinto), si no a la entrada. */
  const irALugar = (id) => {
    const l = idx.porId.get(id);
    if (!l) return;
    const mismo = l.plantilla === lugar.plantilla && l.fotos[punto] ? punto : 'P1';
    if (mismo === punto && l.espejo === lugar.espejo) yawPendiente.current = inst?.yaw;
    else {
      const p2 = demo.plantillas[l.plantilla].puntos.find((q) => q.codigo === mismo);
      yawPendiente.current = p2?.mirada !== undefined ? (l.espejo ? -p2.mirada : p2.mirada) * RAD : undefined;
    }
    setLugarId(id);
    setPunto(mismo);
  };
  const enEdificio = lugar && lugar.ei >= 0;
  const pisoDe = (pi) => (enEdificio ? demo.edificios[lugar.ei].pisos[pi]?.deptos[lugar.di] : null);
  const arriba = enEdificio ? pisoDe(lugar.pi + 1) : null;
  const abajo = enEdificio ? pisoDe(lugar.pi - 1) : null;
  const vecino = enEdificio
    ? demo.edificios[lugar.ei].pisos[lugar.pi].deptos[lugar.di === 0 ? 1 : 0]
    : lugar && demo.casas[(lugar.di + 1) % demo.casas.length];

  // ── El agente en la planta: se arrastra a un punto y cae ahí ─────────────
  const puntoBajo = (cx, cy) => {
    const r = plantaRef.current?.getBoundingClientRect();
    if (!r) return null;
    let mejor = null, d = 28;
    for (const q of puntos) {
      if (!lugar.fotos[q.codigo]) continue;
      const e = Math.hypot(r.left + q.x * r.width - cx, r.top + q.y * r.height - cy);
      if (e < d) { d = e; mejor = q.codigo; }
    }
    return mejor;
  };
  const soltarEn = (cod) => {
    if (!cod || !lugar.fotos[cod]) return;
    if (cod !== punto) yawPendiente.current = rumbo(porCodigo.get(punto), porCodigo.get(cod));
    setPunto(cod);
    setCae(cod);
    setTimeout(() => setCae(null), 900);
  };
  function bajar(ev) {
    if (ev.button !== 0) return;
    ev.preventDefault();
    setPanel('planta');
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

  function moverDivisor(ev) {
    ev.preventDefault();
    const r = lienzo.current.getBoundingClientRect();
    const mover = (e) => setDivision(Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / r.width)));
    const soltar = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
  }

  const p = porCodigo.get(punto);
  const boton = 'rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <section ref={seccion} id="syncroniza-360" aria-label="Syncroniza 360" className="border-t border-white/10 bg-negro">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-12 sm:py-28">
        <div className="max-w-3xl">
          <Revelar as="p" className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-iso-sky">Syncroniza 360</Revelar>
          <Revelar as="h2" retraso={80} className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
            La obra en 360°, semana a semana.
          </Revelar>
          <Revelar as="p" retraso={140} className="mt-5 max-w-2xl text-lg leading-relaxed text-white/60">
            Una foto 360 por punto de cada depto, todas las semanas. Se recorre el edificio como Street View, depto
            por depto y piso por piso, y se vuelve atrás en el tiempo para ver cómo avanzan las terminaciones.
          </Revelar>
        </div>

        <div className="mt-12 grid items-start gap-5 lg:grid-cols-12">
          {/* El visor */}
          <div className="relative overflow-hidden rounded-[22px] border border-white/12 bg-carbon lg:col-span-8">
            <div className="relative aspect-[4/3] w-full sm:aspect-[16/10]">
              <canvas ref={lienzo} className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${listo ? 'opacity-100' : 'opacity-0'}`} aria-label={p ? `Foto 360 de ${p.nombre}` : 'Foto 360'} />
              {!listo && <p className="absolute inset-0 grid place-items-center font-mono text-xs uppercase tracking-[0.18em] text-texto-4">Cargando foto 360…</p>}

              {lugar && p && (
                <>
                  {/* Cabecera: dónde está y cómo moverse por el edificio */}
                  <div className="absolute inset-x-3 top-3 flex flex-wrap items-center gap-2">
                    <p className="pointer-events-none truncate rounded-xl bg-black/55 px-3 py-2 text-[13.5px] backdrop-blur-md">
                      {enEdificio && <span className="text-white/55">{lugar.edificio} · </span>}
                      <b className="font-semibold">{lugar.nombre}</b> · {p.nombre}
                      {fotoB && <span className="text-white/55"> · semana del {fechaCorta(fotoB.semana)}</span>}
                    </p>
                    <div className="ml-auto flex items-center gap-0.5 rounded-xl bg-black/55 p-1 backdrop-blur-md">
                      {enEdificio && (
                        <>
                          <button type="button" className={boton} disabled={!arriba} onClick={() => irALugar(arriba.id)} title={arriba ? `Subir al ${arriba.nombre}` : 'Último piso'}>↑ Piso</button>
                          <button type="button" className={boton} disabled={!abajo} onClick={() => irALugar(abajo.id)} title={abajo ? `Bajar al ${abajo.nombre}` : 'Primer piso'}>↓ Piso</button>
                        </>
                      )}
                      {vecino && <button type="button" className={boton} onClick={() => irALugar(vecino.id)} title={`Ir al ${vecino.nombre}`}>{enEdificio ? 'Depto vecino' : 'Casa siguiente'} →</button>}
                    </div>
                  </div>

                  {/* Flechas del suelo hacia los puntos vecinos */}
                  {listo && !comparar && vecinos.map((n) => {
                    if (!lugar.fotos[n.codigo]) return null;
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
                </>
              )}

              {/* La cortina: dos semanas del mismo punto */}
              {comparar && fotoA && fotoB && (
                <>
                  <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white/90" style={{ left: `${division * 100}%` }}>
                    <button type="button" onPointerDown={moverDivisor} aria-label="Mover la cortina"
                      className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none place-items-center rounded-full bg-white text-black shadow-xl">
                      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                  </div>
                  <span className="pointer-events-none absolute bottom-16 left-3 rounded-lg bg-black/60 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] backdrop-blur">{fechaCorta(fotoA.semana)}</span>
                  <span className="pointer-events-none absolute bottom-16 right-3 rounded-lg bg-black/60 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] backdrop-blur">{fechaCorta(fotoB.semana)}</span>
                </>
              )}

              {/* La máquina del tiempo */}
              {demo && lugar && (
                <div className="sin-barra absolute inset-x-3 bottom-3 flex items-center gap-2 overflow-x-auto rounded-xl bg-black/60 p-1.5 backdrop-blur-md">
                  {demo.semanas.map((s, i) => {
                    const hay = !!lugar.fotos[punto]?.[i];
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
              )}
            </div>
          </div>

          {/* El edificio o la planta del depto, con el agente */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="rounded-[22px] border border-white/12 bg-carbon p-4">
              <div className="flex gap-1 rounded-xl bg-white/[0.04] p-1" role="tablist">
                {[['planta', 'Planta del depto'], ['edificio', 'Edificio']].map(([id, t]) => (
                  <button key={id} type="button" role="tab" aria-selected={panel === id} onClick={() => setPanel(id)}
                    className={`flex-1 rounded-lg px-3 py-1.5 text-[13px] font-semibold transition ${panel === id ? 'bg-white text-black' : 'text-white/70 hover:bg-white/5'}`}>{t}</button>
                ))}
              </div>

              {panel === 'planta' && pl && (
                <>
                  <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-texto-3">{lugar.nombre} · {pl.nombre}{lugar.espejo ? ' espejo' : ''}{lugar.variante ? ` · ${lugar.variante}` : ''}</p>
                  <div ref={plantaRef} className="relative mt-3 overflow-hidden rounded-xl bg-white" style={{ aspectRatio: `${pl.ancho_m} / ${pl.alto_m}` }}>
                    {/* Los espejo usan su planta reflejada con las etiquetas derechas (*-espejo.svg). */}
                    <img src={lugar.espejo ? pl.plano.replace('.svg', '-espejo.svg') : pl.plano} alt={`Planta del ${lugar.nombre}`} className="absolute inset-0 h-full w-full" draggable="false" />
                    {p && (
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                        <g transform={`translate(${p.x * 100} ${p.y * 100})`}>
                          <path d="M0 0 L-7 -13 A15 15 0 0 1 7 -13 Z" fill="#37B6FF" opacity="0.35" transform={`rotate(${(vista * 180) / Math.PI})`} />
                        </g>
                      </svg>
                    )}
                    {puntos.map((q) => {
                      const hay = !!lugar.fotos[q.codigo];
                      return (
                        <button key={q.codigo} type="button" onClick={() => soltarEn(q.codigo)} disabled={!hay} aria-label={`Ir a ${q.nombre}`} title={hay ? q.nombre : `${q.nombre} · sin fotos aún`}
                          className={`absolute grid h-4 w-4 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white shadow transition ${!hay ? 'bg-[#98A2B3]' : q.codigo === punto ? 'scale-125 bg-[#0C699D]' : 'bg-[#2f6fe4] hover:scale-125'} ${cerca === q.codigo ? 'ring-4 ring-iso-sky/40' : ''}`}
                          style={{ left: `${q.x * 100}%`, top: `${q.y * 100}%` }} />
                      );
                    })}
                    {cae && porCodigo.get(cae) && (
                      <img src={AGENTE} alt="" width={40} height={40} draggable="false"
                        className="agente-cae pointer-events-none absolute h-10 w-10 -translate-x-1/2 -translate-y-full"
                        style={{ left: `${porCodigo.get(cae).x * 100}%`, top: `${porCodigo.get(cae).y * 100}%` }} />
                    )}
                  </div>
                </>
              )}

              {panel === 'edificio' && demo && (
                <div className="mt-3 space-y-4">
                  <div className="grid grid-cols-2 gap-2.5">
                    {demo.edificios.map((e) => (
                      <div key={e.id} className="rounded-xl border border-white/10 p-2">
                        <p className="mb-1.5 text-[12.5px] font-semibold">{e.nombre}</p>
                        {[...e.pisos].reverse().map((pi) => (
                          <div key={pi.nombre} className="mb-1 grid grid-cols-2 gap-1">
                            {pi.deptos.map((d) => (
                              <button key={d.id} type="button" onClick={() => { irALugar(d.id); setPanel('planta'); }}
                                className={`rounded-md px-1.5 py-1 font-mono text-[11.5px] transition ${d.id === lugarId ? 'bg-iso-sky text-black' : 'bg-white/[0.06] text-white/80 hover:bg-white/15'}`}>
                                {d.codigo}
                              </button>
                            ))}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div>
                    <p className="mb-1.5 text-[12.5px] font-semibold">Casas</p>
                    <div className="grid grid-cols-7 gap-1">
                      {demo.casas.map((c) => (
                        <button key={c.id} type="button" onClick={() => { irALugar(c.id); setPanel('planta'); }} title={c.nombre}
                          className={`rounded-md py-1 font-mono text-[11.5px] transition ${c.id === lugarId ? 'bg-iso-sky text-black' : 'bg-white/[0.06] text-white/80 hover:bg-white/15'}`}>
                          {c.codigo.replace('Casa ', '')}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-4 flex items-center gap-3">
                <button type="button" onPointerDown={bajar} aria-label="Arrastrar al agente a un punto de la planta"
                  className={`h-12 w-12 shrink-0 cursor-grab touch-none overflow-hidden rounded-xl bg-[#142b49] ring-1 ring-iso-sky/40 ${arrastre ? 'opacity-30' : ''}`}>
                  <img src={AGENTE} alt="" width={48} height={48} draggable="false" className="pointer-events-none h-full w-full object-contain" />
                </button>
                <p className="text-[13px] leading-snug text-texto-2">
                  Arrastre al <b className="text-white">agente</b> a un punto azul de la planta, o elija otro depto en <b className="text-white">Edificio</b>.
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
