import { lazy, Suspense } from 'react';
import { ArrowRight, Box, Bot, CalendarCheck, LineChart, MessageCircle, Rotate3d } from 'lucide-react';
import { Aparecer, Encabezado } from './piezas.jsx';

// La suite completa (13-dic-2026, Matías: «tenemos que tener nuestros servicios
// al completo: 4D, agente, 360, curvas… el apartado del agente era muy bueno,
// algo más interactivo, dale color»). Cada servicio tiene un color propio que
// se repite en su tarjeta y en el halo de su banda, para que se reconozca al
// bajar por la página.
const SERVICIOS = [
  { id: 'plataforma', nombre: 'Control de obra', texto: 'Curva S, valor ganado, costos con iConstruye, hormigón y terminaciones.', icono: LineChart, color: '#2563EB' },
  { id: 'herramientas', nombre: 'Syncroniza 4D', texto: 'Modelo de Revit y programa de MS Project vinculados, semana a semana.', icono: Box, color: '#F97316' },
  { id: 'last-planner-demo', nombre: 'Last Planner', texto: 'Restricciones, compromisos y PPC de la semana, con sus causas.', icono: CalendarCheck, color: '#16A34A' },
  { id: 'agente', nombre: 'Agente Syncroniza', texto: 'Responde, presenta el 4D y envía el informe semanal.', icono: Bot, color: '#0EA5E9' },
  { id: 'syncroniza-360', nombre: 'Recorrido 360°', texto: 'La obra como Street View, con máquina del tiempo por semana.', icono: Rotate3d, color: '#7C3AED' },
  { id: 'terreno', nombre: 'Terreno por WhatsApp', texto: 'Fotos, audios y guías que alimentan el avance real.', icono: MessageCircle, color: '#0D9488' },
];

export function MapaSuite() {
  return (
    <section id="producto" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <Encabezado centrado sobretitulo="La suite" titulo="Todo el control de la obra, conectado.">
        Seis servicios sobre una sola base de datos: lo que se reporta en terreno mueve el avance, el
        avance mueve la Curva S y los costos, y el agente lo cuenta.
      </Encabezado>
      <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICIOS.map(({ id, nombre, texto, icono: Icono, color }, i) => (
          <Aparecer as="li" key={id} retraso={(i % 3) * 70}>
            <a
              href={`#${id}`}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-linea bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(16,24,40,0.3)]"
              style={{ '--c': color }}
            >
              {/* Un velo del color del servicio, que se enciende al pasar el mouse. */}
              <span aria-hidden="true" className="absolute inset-0 opacity-60 transition-opacity duration-300 group-hover:opacity-100" style={{ background: `radial-gradient(120% 90% at 100% 0%, ${color}1f 0%, transparent 60%)` }} />
              <span className="relative flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm" style={{ background: color }}>
                <Icono size={22} aria-hidden="true" />
              </span>
              <h3 className="relative mt-5 text-lg font-semibold text-tinta">{nombre}</h3>
              <p className="relative mt-1.5 flex-1 text-[15px] leading-relaxed text-tinta-3">{texto}</p>
              <span className="relative mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold" style={{ color }}>
                Ver en acción <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </a>
          </Aparecer>
        ))}
      </ul>
    </section>
  );
}

// Las secciones interactivas vienen de la versión oscura (src/landing) y se
// bajan aparte: three.js y las demos no pesan en la carga del héroe.
const Herramientas4D = lazy(() => import('../landing/Herramientas4D.jsx'));
const Prueba4D = lazy(() => import('../landing/Prueba4D.jsx'));
const PruebaLastPlanner = lazy(() => import('../landing/PruebaLastPlanner.jsx'));
const Agente = lazy(() => import('../landing/Agente.jsx'));
const Syncroniza360 = lazy(() => import('../landing/Syncroniza360.jsx'));

// Banda oscura teñida con el color del servicio: un halo arriba y una línea
// fina de color en el borde. Las secciones de adentro pierden su fondo negro
// (`.banda section` en index.css) y toman el de la banda.
function Banda({ color, fondo, children }) {
  return (
    <div
      className="banda relative overflow-hidden text-texto"
      style={{ '--banda': color, background: `radial-gradient(70% 55% at 15% 0%, ${color}38 0%, transparent 70%), radial-gradient(60% 50% at 95% 100%, ${color}1f 0%, transparent 70%), ${fondo}` }}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
      <Suspense fallback={<div className="min-h-[80vh]" />}>{children}</Suspense>
    </div>
  );
}

const color = (id) => SERVICIOS.find((s) => s.id === id).color;

export function Bandas() {
  return (
    <>
      <Banda color={color('herramientas')} fondo="#0E1117">
        <Herramientas4D />
        <Prueba4D />
      </Banda>
      <Banda color={color('last-planner-demo')} fondo="#0B1410">
        <PruebaLastPlanner />
      </Banda>
      <Banda color={color('agente')} fondo="#0A1222">
        <Agente />
      </Banda>
      <Banda color={color('syncroniza-360')} fondo="#100D1F">
        <Syncroniza360 />
      </Banda>
    </>
  );
}
