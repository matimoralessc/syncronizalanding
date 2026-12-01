import { useEffect, useRef, useState } from 'react';
import { OBRA, EVM, FAMILIAS, PPC, planPct, realPct, fechaDeSemana } from '../anim/datos/obra.js';
import { num, fechaCorta } from '../anim/marca.js';

// Las demostraciones de la sección del agente (Agente.jsx), una por capacidad.
// Todo sale de la obra de ejemplo de la landing (anim/datos/obra.js), así la
// página no se contradice. Se llama «el agente Syncroniza», nunca «capataz».

const pts = (v) => num(v, 1);
const corte = fechaCorta(fechaDeSemana(OBRA.corte));
const AVATAR = '/agente-syncroniza-3d.webp';

// ── 1. Consultas ─────────────────────────────────────────────────────────
const brecha = EVM.planCorte - EVM.realCorte;
const semanasAtraso = (() => {
  let w = OBRA.corte;
  while (w > 0 && planPct(w) > EVM.realCorte) w -= 0.05;
  return OBRA.corte - w;
})();
const peorFamilia = FAMILIAS
  .map((f) => ({ ...f, uso: (100 * f.gastado) / f.presupuesto }))
  .sort((a, b) => (b.uso - EVM.realCorte) - (a.uso - EVM.realCorte))[0];

// `pantalla`: lo que el agente mira en su tablet mientras responde.
const RESPUESTAS = [
  {
    pregunta: '¿Cómo va el avance de la obra?', pantalla: 'curva',
    claves: ['avance', 'atras', 'curva', 'spi', 'plazo', 'va la obra', 'como vamos'],
    respuesta: `Al corte del ${corte} vamos en *${pts(EVM.realCorte)} %* contra ${pts(EVM.planCorte)} % programado: ${pts(brecha)} puntos abajo, unas *${num(semanasAtraso, 1)} semanas de atraso* (SPI ${num(EVM.spi, 2)}).\n\nLa principal desviación está en la obra gruesa de la torre, desplazada por las lluvias de invierno.`,
  },
  {
    pregunta: '¿Qué familia de costos está más complicada?', pantalla: 'costos',
    claves: ['costo', 'familia', 'gasto', 'presupuesto', 'plata', 'cpi', 'complicad'],
    respuesta: `*${peorFamilia.nombre}*: lleva ${pts(peorFamilia.uso)} % de su presupuesto gastado con ${pts(EVM.realCorte)} % de avance de la obra. El gasto avanza más rápido que la obra.\n\nEl CPI de la obra está en ${num(EVM.cpi, 2)}.`,
  },
  {
    pregunta: '¿Cuánto le hemos facturado a Hormigones Andes?', pantalla: 'costos',
    claves: ['factur', 'pag', 'proveedor', 'hormigones andes', 'iconstruye'],
    respuesta: 'A *Hormigones Andes* van 38 facturas por *$412.684.300* neto. Pagadas 31; por pagar *$58.920.000*, la más antigua de hace 34 días.\n\nEl detalle por factura está en Costos → Maestro de proveedores.',
  },
  {
    pregunta: '¿Cuántos m³ necesito para el lunes?', pantalla: '4d',
    claves: ['m3', 'm³', 'hormig', 'lunes', 'cubic', 'losa'],
    respuesta: 'Para el lunes hay planificados *84,6 m³* en el 4D: losa del piso 14, sectores 1 y 2 (H-30).\n\nSe requieren 12 camiones de 7,5 m³, con margen de una guía.',
  },
  {
    pregunta: '¿Qué restricciones vencen esta semana?', pantalla: 'programa',
    claves: ['restric', 'vence', 'compromiso', 'last planner', 'pendiente', 'ppc'],
    respuesta: 'Vencen 3 esta semana:\n\n• *R-044* Moldaje losa piso 12 · M. Díaz · 14/10\n• *R-047* No llegó el fierro del piso 13 · Juan Soto · 15/10\n• *R-046* Grúa en mantención el jueves · P. Rojas · 15/10',
  },
  {
    pregunta: '¿Quién validó la última guía?', pantalla: 'recorrido',
    claves: ['quien', 'quién', 'valid', 'ultima', 'última', 'guia', 'guía'],
    respuesta: 'La guía *N° 48213* de Hormigones Andes (7,5 m³ H-30, losa piso 13) la validó *Claudio Reyes* hoy a las 11:41, desde el WhatsApp.',
  },
];
const NO_SE = 'Esa consulta se revisa con los datos de su obra en la demostración.\n\nPruebe con una de las preguntas sugeridas.';

function responder(texto) {
  const t = texto.toLowerCase();
  let mejor = null, puntos = 0;
  for (const r of RESPUESTAS) {
    const n = r.claves.filter((c) => t.includes(c)).length;
    if (n > puntos) { mejor = r; puntos = n; }
  }
  return mejor;
}

// *negrita* de WhatsApp y saltos de línea.
function Texto({ t }) {
  return t.split('\n').map((linea, i) => (
    <span key={i} className="block min-h-[0.6em]">
      {linea.split(/(\*[^*]+\*)/g).map((x, j) => (x.startsWith('*') && x.endsWith('*') ? <b key={j}>{x.slice(1, -1)}</b> : x))}
    </span>
  ));
}

const hora = () => new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** El chat. `agente`: el 3D (piensa con la tablet y responde). */
export function Consultas({ agente, alUsar }) {
  const [mensajes, setMensajes] = useState([
    { de: 'bot', t: `Hola, soy el agente Syncroniza de *${OBRA.nombre}*. ¿En qué le puedo ayudar?`, h: '08:00' },
  ]);
  const [escribiendo, setEscribiendo] = useState(false);
  const [entrada, setEntrada] = useState('');
  const lista = useRef(null);
  const usadas = new Set(mensajes.filter((m) => m.de === 'yo').map((m) => m.t));

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: 'smooth' });
  }, [mensajes, escribiendo]);

  function preguntar(texto) {
    const limpio = texto.trim();
    if (!limpio || escribiendo) return;
    alUsar?.();
    setMensajes((m) => [...m, { de: 'yo', t: limpio, h: hora() }]);
    setEntrada('');
    setEscribiendo(true);
    const elegida = RESPUESTAS.find((x) => x.pregunta === limpio) ?? responder(limpio);
    const r = elegida?.respuesta ?? NO_SE;
    agente.current?.pensar(elegida?.pantalla ?? '4d');
    setTimeout(() => {
      setEscribiendo(false);
      setMensajes((m) => [...m, { de: 'bot', t: r, h: hora() }]);
      if (elegida) agente.current?.responder();
      else agente.current?.gesto('hablar', 2.5);
    }, 900 + Math.min(1400, r.length * 6));
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[26px] border border-white/12 bg-[#0b141a]">
      <div className="flex items-center gap-3 bg-[#1f2c33] px-4 py-3">
        <img src={AVATAR} alt="" width={40} height={40} className="h-10 w-10 rounded-full bg-[#142b49] object-cover" />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold">Agente Syncroniza</p>
          <p className="text-[12px] text-[#8696a0]">{escribiendo ? 'escribiendo…' : 'en línea'}</p>
        </div>
      </div>
      <div ref={lista} className="flex-1 space-y-2 overflow-y-auto px-3 py-4" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.035) 1px, transparent 1px)', backgroundSize: '18px 18px' }}>
        {mensajes.map((m, i) => (
          <div key={i} className={`flex ${m.de === 'yo' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-lg px-3 py-2 text-[14px] leading-snug ${m.de === 'yo' ? 'rounded-tr-none bg-[#005c4b]' : 'rounded-tl-none bg-[#1f2c33]'}`}>
              <Texto t={m.t} />
              <span className="mt-1 block text-right text-[10.5px] text-white/45">{m.h}</span>
            </div>
          </div>
        ))}
        {escribiendo && (
          <div className="flex justify-start">
            <div className="flex gap-1 rounded-lg rounded-tl-none bg-[#1f2c33] px-3 py-3">
              {[0, 1, 2].map((k) => <i key={k} className="h-2 w-2 animate-bounce rounded-full bg-white/50" style={{ animationDelay: `${k * 0.15}s` }} />)}
            </div>
          </div>
        )}
      </div>
      <div className="sin-barra flex gap-2 overflow-x-auto px-3 pb-2 pt-1">
        {RESPUESTAS.filter((r) => !usadas.has(r.pregunta)).map((r) => (
          <button key={r.pregunta} type="button" onClick={() => preguntar(r.pregunta)} disabled={escribiendo}
            className="shrink-0 rounded-full border border-[#00a884]/50 px-3 py-1.5 text-[12.5px] text-[#25d366] transition hover:bg-[#00a884]/15 disabled:opacity-50">
            {r.pregunta}
          </button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); preguntar(entrada); }} className="flex items-center gap-2 bg-[#1f2c33] px-3 py-2.5">
        <input value={entrada} onChange={(e) => setEntrada(e.target.value)} onFocus={alUsar} placeholder="Escriba una consulta…" aria-label="Pregunta para el agente"
          className="min-w-0 flex-1 rounded-full bg-[#2a3942] px-4 py-2.5 text-[16px] text-white placeholder:text-[#8696a0] focus:outline-none sm:text-[14px]" />
        <button type="submit" aria-label="Enviar" disabled={!entrada.trim() || escribiendo}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#00a884] text-white disabled:opacity-40">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" /></svg>
        </button>
      </form>
    </div>
  );
}

// ── 2. Guía del 4D ───────────────────────────────────────────────────────
// Un recorrido de «Presentar» con el agente en cada parada.
const PARADAS = [
  { titulo: 'Acceso y faena', gesto: 'saludar', pantalla: '4d', que: 'Saluda', voz: 9 },
  { titulo: 'Torre · obra gruesa del piso 6', gesto: 'hablar', pantalla: '4d', que: 'Explica', voz: 14 },
  { titulo: 'Losa del piso 14 · hormigonado del lunes', gesto: 'mostrar', pantalla: '4d', que: 'Muestra el 4D', voz: 11 },
  { titulo: `Curva S al ${corte}`, gesto: 'mostrar', pantalla: 'curva', que: 'Muestra la Curva S', voz: 12 },
];
const PARADA_MS = 3400;

const ondas = Array.from({ length: 28 }, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));

export function Guia({ alParada }) {
  const [i, setI] = useState(0);
  useEffect(() => { alParada?.(PARADAS[i]); }, [i, alParada]);
  useEffect(() => {
    const t = setTimeout(() => setI((x) => (x + 1) % PARADAS.length), PARADA_MS);
    return () => clearTimeout(t);
  }, [i]);
  return (
    <div className="flex h-full flex-col rounded-[22px] border border-white/12 bg-carbon p-5">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-texto-3">Presentar · recorrido de obra</p>
        <span className="flex items-center gap-1.5 rounded-full bg-[#E53E3E]/15 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#ff8a8a]">
          <i className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E53E3E]" /> Grabando
        </span>
      </div>
      <ol className="mt-4 flex-1 space-y-2">
        {PARADAS.map((p, k) => (
          <li key={p.titulo} className={`rounded-xl border px-3.5 py-3 transition-colors duration-500 ${k === i ? 'border-iso-sky/50 bg-iso-sky/[0.07]' : 'border-white/[0.06] bg-white/[0.02]'}`}>
            <div className="flex items-baseline gap-3">
              <span className={`font-mono text-[12px] ${k === i ? 'text-iso-sky' : 'text-texto-4'}`}>{String(k + 1).padStart(2, '0')}</span>
              <p className={`min-w-0 flex-1 truncate text-[14px] ${k === i ? 'font-semibold' : 'text-texto-2'}`}>{p.titulo}</p>
              <span className="shrink-0 text-[12px] text-texto-3">{p.que}</span>
            </div>
            {k === i && (
              <div className="mt-2.5 flex items-center gap-3 pl-7">
                <div className="flex h-5 flex-1 items-center gap-[3px]">
                  {ondas.map((h, j) => (
                    <i key={j} className="w-[3px] rounded-full bg-iso-sky/70 animate-pulse" style={{ height: `${h * 100}%`, animationDelay: `${(j % 7) * 0.11}s` }} />
                  ))}
                </div>
                <span className="font-mono text-[11px] text-texto-3">0:{String(p.voz).padStart(2, '0')}</span>
              </div>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
        <span className="mr-1 text-[12.5px] text-texto-3">Video en</span>
        {['16:9', '9:16', '4:5'].map((f) => (
          <span key={f} className="rounded-md border border-white/10 px-2 py-1 font-mono text-[11.5px] text-texto-2">{f}</span>
        ))}
      </div>
    </div>
  );
}

// ── 3. Recorrido 360 ─────────────────────────────────────────────────────
// La planta de un piso con sus puntos 360: el agente se arrastra a un punto.
const PUNTOS = [
  { x: 70, y: 70, lugar: 'Depto 1 · Living' }, { x: 160, y: 62, lugar: 'Depto 1 · Cocina' }, { x: 92, y: 150, lugar: 'Depto 1 · Dormitorio' },
  { x: 238, y: 108, lugar: 'Pasillo' }, { x: 318, y: 66, lugar: 'Depto 2 · Living' }, { x: 404, y: 74, lugar: 'Depto 2 · Cocina' },
  { x: 330, y: 152, lugar: 'Depto 2 · Dormitorio' }, { x: 412, y: 160, lugar: 'Depto 2 · Baño' },
];

export function Recorrido({ alSoltar, alUsar }) {
  const svg = useRef(null);
  const [arrastre, setArrastre] = useState(null); // {x, y} en pantalla
  const [cerca, setCerca] = useState(null);
  const [en, setEn] = useState(null); // el punto donde cayó

  const puntoBajo = (cx, cy) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return null;
    const x = ((cx - r.left) / r.width) * 480, y = ((cy - r.top) / r.height) * 220;
    let mejor = null, d = 34;
    PUNTOS.forEach((p, k) => { const e = Math.hypot(p.x - x, p.y - y); if (e < d) { d = e; mejor = k; } });
    return mejor;
  };

  function bajar(ev) {
    if (ev.button !== 0) return;
    ev.preventDefault();
    alUsar?.();
    setEn(null);
    setArrastre({ x: ev.clientX, y: ev.clientY });
    const mover = (e) => { setArrastre({ x: e.clientX, y: e.clientY }); setCerca(puntoBajo(e.clientX, e.clientY)); };
    const soltar = (e) => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      const k = puntoBajo(e.clientX, e.clientY);
      setArrastre(null); setCerca(null);
      if (k !== null) { setEn(k); alSoltar?.(PUNTOS[k]); }
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
  }

  return (
    <div className="flex h-full flex-col rounded-[22px] border border-white/12 bg-carbon p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-texto-3">Recorrido 360 · Torre · Piso 4</p>
      <svg ref={svg} viewBox="0 0 480 220" className="mt-4 w-full rounded-xl bg-[#f4f2ee]" role="img" aria-label="Planta del piso con puntos 360">
        <g fill="none" stroke="#1d2433" strokeWidth="5" strokeLinecap="square">
          <rect x="16" y="16" width="448" height="188" />
          <path d="M210 16v70M210 130v74M270 16v70M270 130v74M16 108h120M170 108h40M270 104h70M380 104h84M120 108v96M360 104v100" />
        </g>
        <g fill="#1d2433" fontFamily="Geist Variable, sans-serif" fontSize="13" fontWeight="600" opacity="0.75">
          <text x="70" y="196">Depto 1</text><text x="330" y="196">Depto 2</text>
        </g>
        {PUNTOS.map((p, k) => (
          <g key={k} className="cursor-pointer" onClick={() => { alUsar?.(); setEn(k); alSoltar?.(p); }}>
            <circle cx={p.x} cy={p.y} r={cerca === k ? 15 : 0} fill="#37B6FF" opacity="0.25" />
            <circle cx={p.x} cy={p.y} r="7.5" fill={en === k ? '#0C699D' : '#2f6fe4'} stroke="#fff" strokeWidth="2.5" />
          </g>
        ))}
        {en !== null && (
          <g className="agente-cae" style={{ transformOrigin: `${PUNTOS[en].x}px ${PUNTOS[en].y}px` }}>
            <image href={AVATAR} x={PUNTOS[en].x - 22} y={PUNTOS[en].y - 46} width="44" height="44" />
          </g>
        )}
      </svg>
      <div className="mt-4 flex items-center gap-4">
        <button type="button" onPointerDown={bajar} aria-label="Arrastrar al agente a un punto"
          className={`h-14 w-14 shrink-0 cursor-grab touch-none overflow-hidden rounded-xl bg-[#142b49] ring-1 ring-iso-sky/40 ${arrastre ? 'opacity-30' : ''}`}>
          <img src={AVATAR} alt="" width={56} height={56} draggable="false" className="pointer-events-none h-full w-full object-contain" />
        </button>
        <p className="text-[13.5px] leading-snug text-texto-2">
          {en !== null
            ? <>Entrando a la foto 360 de <b className="text-white">{PUNTOS[en].lugar}</b>.</>
            : <>Arrastre al agente a un <b className="text-[#5b9bff]">punto azul</b> de la planta (o toque el punto) para entrar a la foto 360 de ese lugar.</>}
        </p>
      </div>
      {arrastre && (
        <img src={AVATAR} alt="" width={64} height={64} draggable="false"
          className="pointer-events-none fixed z-[70] h-16 w-16 -translate-x-1/2 -translate-y-[90%] drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]"
          style={{ left: arrastre.x, top: arrastre.y }} />
      )}
    </div>
  );
}

// ── 4. Informe semanal ───────────────────────────────────────────────────
const W = 300, H = 92;
const curva = (f, hasta) => Array.from({ length: hasta + 1 }, (_, s) => `${(s / OBRA.semanas) * W},${H - (f(s) / 100) * H}`).join(' ');
const ppcSemana = PPC[PPC.length - 1].ppc;

export function Informe() {
  return (
    <div className="flex h-full flex-col rounded-[22px] border border-white/12 bg-carbon p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#D92D20] font-mono text-[11px] font-bold">PDF</span>
        <div className="min-w-0">
          <p className="text-[16px] font-semibold">Informe semanal</p>
          <p className="truncate font-mono text-[10.5px] uppercase tracking-[0.14em] text-texto-3">{OBRA.nombre} · semana del {corte}</p>
        </div>
      </div>
      <p className="mt-5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-texto-3">Curva S · avance acumulado</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-[92px] w-full" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={curva(planPct, OBRA.semanas)} fill="none" stroke="#9B9B9B" strokeWidth="1.6" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
        <polyline points={curva((s) => realPct(s) ?? 0, OBRA.corte)} fill="none" stroke="#37B6FF" strokeWidth="2.6" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {[
          ['Avance real', `${pts(EVM.realCorte)} %`, `programado ${pts(EVM.planCorte)} %`, 'text-white'],
          ['SPI · plazo', num(EVM.spi, 2), `${num(semanasAtraso, 1)} semanas de atraso`, 'text-[#ECC94B]'],
          ['CPI · costo', num(EVM.cpi, 2), 'gasto sobre lo ganado', 'text-[#ED8936]'],
          ['PPC semanal', `${ppcSemana} %`, 'compromisos cumplidos', 'text-[#48BB78]'],
        ].map(([t, v, d, c]) => (
          <div key={t} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-texto-3">{t}</p>
            <p className={`mt-1 font-mono text-[22px] ${c}`}>{v}</p>
            <p className="text-[11.5px] text-texto-3">{d}</p>
          </div>
        ))}
      </div>
      <p className="mt-auto pt-4 text-[12.5px] text-texto-3">Llega por WhatsApp a todo el equipo, cada viernes a las 8:00.</p>
    </div>
  );
}
