import { useCallback, useEffect, useRef, useState } from 'react';
import Revelar from './Revelar.jsx';
import AgenteVivo from './AgenteVivo.jsx';
import { Consultas, Guia, Recorrido, Informe } from './AgenteDemos.jsx';

// El agente Syncroniza (renovado el 1-dic-2026 con el agente 3D del visor: el
// mismo monito que camina por la obra en el 4D). A la izquierda, lo que hace;
// al centro el agente, que actúa lo elegido; a la derecha, la demostración.
// Se llama «el agente Syncroniza», nunca «capataz».

const CAPACIDADES = [
  {
    id: 'consultas',
    titulo: 'Responde consultas',
    texto: 'Avance, costos, hormigón y restricciones, con los datos vigentes. En WhatsApp y en la plataforma.',
    actuar: (a) => a.actuar('saludar', '4d', 2.4),
  },
  {
    id: 'guia',
    titulo: 'Guía las presentaciones',
    texto: 'Recorre el modelo 4D parada por parada, explica con su voz y queda grabado en video.',
    actuar: (a) => a.actuar('hablar', '4d'),
  },
  {
    id: 'recorrido',
    titulo: 'Lleva al punto exacto',
    texto: 'Se arrastra a la planta del piso y entra a la foto 360 de ese lugar.',
    actuar: (a) => a.actuar('tablet', 'recorrido'),
  },
  {
    id: 'informe',
    titulo: 'Envía el informe semanal',
    texto: 'Curva S, plazo, costo y compromisos de la semana, al equipo por WhatsApp.',
    actuar: (a) => a.actuar('mostrar', 'curva'),
  },
];
/** Mientras nadie toque nada, pasa sola a la siguiente capacidad. */
const AVANZA_MS = 9000;

export default function Agente() {
  const agente = useRef(null);
  const seccion = useRef(null);
  const [activa, setActiva] = useState(0);
  const [manual, setManual] = useState(false);
  const [aLaVista, setALaVista] = useState(false);

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setALaVista(e.isIntersecting), { threshold: 0.35 });
    if (seccion.current) o.observe(seccion.current);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    if (agente.current) CAPACIDADES[activa].actuar(agente.current);
  }, [activa]);

  useEffect(() => {
    if (manual || !aLaVista) return undefined;
    const t = setTimeout(() => setActiva((i) => (i + 1) % CAPACIDADES.length), AVANZA_MS);
    return () => clearTimeout(t);
  }, [activa, manual, aLaVista]);

  const elegir = (i) => { setManual(true); setActiva(i); };
  const usar = useCallback(() => setManual(true), []);
  const alParada = useCallback((p) => agente.current?.actuar(p.gesto, p.pantalla, p.gesto === 'hablar' ? 0 : 2.6, 'hablar'), []);
  const alSoltar = useCallback(() => agente.current?.actuar('celebrar', 'recorrido', 1.6, 'tablet'), []);

  const id = CAPACIDADES[activa].id;
  return (
    <section ref={seccion} id="agente" aria-label="El agente Syncroniza" className="relative overflow-hidden border-t border-white/10 bg-negro">
      {/* Un halo celeste detrás del agente: lo separa del negro. */}
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-[38%] rounded-full bg-iso-sky/[0.07] blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-5 py-24 sm:px-12 sm:py-28">
        <div className="max-w-3xl">
          <Revelar as="p" className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-iso-sky">El agente Syncroniza</Revelar>
          <Revelar as="h2" retraso={80} className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
            Un integrante más del equipo de obra.
          </Revelar>
          <Revelar as="p" retraso={140} className="mt-5 max-w-2xl text-lg leading-relaxed text-white/60">
            Conoce el programa, el avance y los costos de su obra. Responde por WhatsApp, presenta el modelo 4D y
            lleva a cualquiera al punto exacto de la obra.
          </Revelar>
        </div>

        <div className="mt-14 grid items-stretch gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Lo que hace */}
          <ol className="sin-barra -mx-5 flex gap-2 overflow-x-auto px-5 lg:col-span-4 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0" role="tablist" aria-label="Lo que hace el agente">
            {CAPACIDADES.map((c, i) => (
              <li key={c.id} className="shrink-0 lg:shrink">
                <button type="button" role="tab" aria-selected={i === activa} onClick={() => elegir(i)}
                  className={`relative w-full overflow-hidden rounded-2xl border px-4 py-3 text-left transition-colors duration-500 lg:px-5 lg:py-4 ${i === activa ? 'border-white/15 bg-white/[0.05]' : 'border-transparent hover:bg-white/[0.03]'}`}>
                  <span className="flex items-baseline gap-3">
                    <span className={`font-mono text-[12px] ${i === activa ? 'text-iso-sky' : 'text-texto-4'}`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={`whitespace-nowrap text-[15.5px] font-semibold lg:whitespace-normal ${i === activa ? '' : 'text-texto-2'}`}>{c.titulo}</span>
                  </span>
                  <span className={`mt-1.5 hidden pl-8 text-[14px] leading-relaxed text-white/55 lg:block ${i === activa ? '' : 'lg:hidden'}`}>{c.texto}</span>
                  {i === activa && !manual && aLaVista && (
                    <i key={activa} aria-hidden="true" className="agente-progreso absolute bottom-0 left-0 h-[2px] bg-iso-sky/70" style={{ animationDuration: `${AVANZA_MS}ms` }} />
                  )}
                </button>
              </li>
            ))}
          </ol>
          <p className="-mt-4 text-[14.5px] leading-relaxed text-white/55 lg:hidden">{CAPACIDADES[activa].texto}</p>

          {/* El agente y la demostración */}
          <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:col-span-8">
            <div className="relative mx-auto h-[300px] w-full max-w-[260px] sm:h-[460px] sm:max-w-none">
              <AgenteVivo ref={agente} />
              {/* El piso: una sombra suave bajo los pies. */}
              <div aria-hidden="true" className="absolute bottom-1 left-1/2 h-5 w-40 -translate-x-1/2 rounded-[50%] bg-iso-sky/20 blur-md" />
            </div>
            <div key={id} className="agente-demo h-[500px] min-w-0">
              {id === 'consultas' && <Consultas agente={agente} alUsar={usar} />}
              {id === 'guia' && <Guia alParada={alParada} />}
              {id === 'recorrido' && <Recorrido alSoltar={alSoltar} alUsar={usar} />}
              {id === 'informe' && <Informe />}
            </div>
          </div>
        </div>
        <p className="mt-6 text-right font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">Obra y datos de ejemplo</p>
      </div>
    </section>
  );
}
