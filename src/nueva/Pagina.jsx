import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, Check, ChevronDown, ClipboardCheck, FileText, Gauge,
  FolderOpen, Layers, Mail, PlayCircle, Smartphone,
} from 'lucide-react';
import { Aparecer, Encabezado, FondoVideo, Marco, Video, IR_A_CONTACTO } from './piezas.jsx';
import Terreno from './Terreno.jsx';
import Contacto from './Contacto.jsx';
import { MapaSuite, Bandas } from './Suite.jsx';

// La landing (13-dic-2026, tercera vuelta). Matías: «hoy está horrible… fue
// mala idea lo del scroll». La anterior medía ~13 pantallas, secuestraba la
// rueda del mouse en el héroe y mezclaba 13 secciones. Esta se lee en un par de
// minutos y lleva a una sola cosa: pedir la demostración.
//
// Reglas que se mantienen de las vueltas anteriores:
// - Solo cifras con fuente: las de Panorámica salen de la obra cargada en el 4D
//   (9-nov-2026, programa Rev005) y el −12 % de hormigón viene de la landing de
//   Pedro. Si cambian, se cambian acá.
// - Las grabaciones son de la plataforma real (scripts/estudio-4d), con la obra y
//   las personas anónimas («Obra Demo») salvo Panorámica, que Inspira autorizó.
// - Usted, español neutro, sin emojis (íconos Lucide).

const PANORAMICA = [
  { n: '1.767', t: 'tareas del programa (MS Project)' },
  { n: '3.338', t: 'elementos IFC vinculados' },
  { n: '9', t: 'modelos federados' },
  { n: '84', t: 'semanas de programa' },
];

// La barra va transparente sobre el video del héroe y se vuelve blanca al bajar.
function Nav() {
  const [abajo, setAbajo] = useState(false);
  useEffect(() => {
    const alMover = () => setAbajo(window.scrollY > window.innerHeight * 0.6);
    alMover();
    window.addEventListener('scroll', alMover, { passive: true });
    return () => window.removeEventListener('scroll', alMover);
  }, []);
  const enlace = abajo ? 'text-tinta-2 hover:text-tinta' : 'text-white/80 hover:text-white';
  return (
    <header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${abajo ? 'border-linea bg-white/90 backdrop-blur-md' : 'border-transparent bg-gradient-to-b from-black/45 to-transparent'}`}>
      <nav aria-label="Principal" className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-5 sm:px-8">
        <a href="#inicio" className="flex items-center gap-2.5" aria-label="Syncroniza, volver al inicio">
          <img src="/syncroniza-isotipo.png" alt="" width={28} height={28} className="h-7 w-7" />
          <span className={`text-[17px] font-semibold tracking-tight transition-colors ${abajo ? 'text-tinta' : 'text-white'}`}>Syncroniza</span>
        </a>
        <ul className="hidden items-center gap-6 text-[15px] lg:flex">
          {[['#plataforma', 'Control de obra'], ['#herramientas', '4D'], ['#agente', 'Agente'], ['#syncroniza-360', '360°'], ['#implementacion', 'Implementación']].map(([h, t]) => (
            <li key={h}><a className={`transition-colors ${enlace}`} href={h}>{t}</a></li>
          ))}
        </ul>
        <a href={IR_A_CONTACTO} className={`ml-auto inline-flex items-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${abajo ? 'bg-marca text-white hover:bg-marca-hover' : 'bg-white text-tinta hover:bg-white/90'}`}>
          <span className="sm:hidden">Demostración</span><span className="hidden sm:inline">Solicitar demostración</span>
        </a>
      </nav>
    </header>
  );
}

// El héroe, segunda vuelta (13-dic-2026). Matías sobre la primera: «la primera
// parte no me gusta nada». Abría con el terreno vacío bajo un cielo gris y el
// título encima de la obra. Ahora es cine, y desde la tercera vuelta (13-dic,
// pedido de Matías) con Mirador de Tobalaba: fachadas y andamios encendidos, sin
// el cierre de faena que cruzaba la calle, luz de tarde y la cámara meciéndose
// en bucle con la obra corrida a la derecha para que el texto no la tape.
function Heroe() {
  // Dos videos (14-dic, Matías: «es como solo imagen, no va creciendo la obra»):
  // la obra que se levanta corre una vez y desemboca en el bucle del edificio
  // terminado. El último cuadro de la primera es el paso anterior al primero del
  // bucle; el bucle espera debajo, ya cargado, y la primera se apaga recién
  // cuando él está corriendo, así el cambio no se ve.
  const obra = useRef(null);
  const bucle = useRef(null);
  const [enBucle, setEnBucle] = useState(false);
  useEffect(() => {
    const o = obra.current, b = bucle.current;
    if (!o || !b) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      o.removeAttribute('autoplay'); o.pause(); setEnBucle(true);
      return;
    }
    const alTerminar = () => {
      b.currentTime = 0;
      b.play().then(() => setEnBucle(true)).catch(() => setEnBucle(true));
    };
    o.addEventListener('ended', alTerminar);
    return () => o.removeEventListener('ended', alTerminar);
  }, []);
  return (
    <section id="inicio" className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#0B1220] text-white md:items-center">
      <video
        ref={bucle}
        muted
        loop
        playsInline
        preload="auto"
        poster="/4d/heroe-mirador-inicio.webp"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source media="(max-width: 767px)" src="/4d/heroe-mirador-movil.mp4" type="video/mp4" />
        <source src="/4d/heroe-mirador.mp4" type="video/mp4" />
      </video>
      <video
        ref={obra}
        autoPlay
        muted
        playsInline
        preload="auto"
        poster="/4d/heroe-mirador-obra-inicio.webp"
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full object-cover ${enBucle ? 'invisible' : ''}`}
      >
        <source media="(max-width: 767px)" src="/4d/heroe-mirador-obra-movil.mp4" type="video/mp4" />
        <source src="/4d/heroe-mirador-obra.mp4" type="video/mp4" />
      </video>
      {/* Velos: el texto se apoya en la izquierda; la obra, a la derecha, queda limpia. */}
      <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(6,10,20,0.9)_0%,rgba(6,10,20,0.78)_30%,rgba(6,10,20,0.35)_50%,rgba(6,10,20,0)_66%)] md:block" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#060A14]/70 to-transparent" />
      <div aria-hidden="true" className="absolute inset-0 bg-[#060A14]/40 md:hidden" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-[#060A14] via-[#060A14]/85 to-transparent md:h-1/4 md:via-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-32 sm:px-8 md:pb-24">
        <div className="max-w-[34rem]">
          <Aparecer as="p" className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/60">
            Valor ganado · Last Planner System · BIM 4D
          </Aparecer>
          <Aparecer as="h1" retraso={80} className="mt-5 text-[2.7rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-6xl lg:text-[4.6rem]">
            Digitalizamos la obra,
            <span className="block text-white/55">de terreno a gerencia.</span>
          </Aparecer>
          <Aparecer as="p" retraso={160} className="mt-7 text-lg leading-relaxed text-white/75">
            El terreno reporta por WhatsApp. Syncroniza lo convierte en avance por elemento del modelo
            4D, valor ganado con SPI y CPI, compromisos Last Planner y costos con iConstruye. Gerencia
            ve el estado real de cada obra, cada semana, sin consolidar planillas.
          </Aparecer>
          <Aparecer retraso={240} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={IR_A_CONTACTO} className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3.5 text-[15px] font-semibold text-tinta transition-colors hover:bg-white/90">
              Solicitar demostración <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a href="#producto" className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3.5 text-[15px] font-semibold text-white backdrop-blur transition-colors hover:bg-white/20">
              Ver la suite
            </a>
          </Aparecer>
        </div>
      </div>

      {/* Pie de foto: lo que se ve es el modelo real de una obra, no una ilustración. */}
      <p className="absolute bottom-6 right-5 hidden items-center gap-2 text-[13px] text-white/70 sm:right-8 md:flex">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" aria-hidden="true" />
        Obra Mirador de Tobalaba · modelo 4D en Syncroniza
      </p>
    </section>
  );
}

// Por qué Syncroniza (13-dic, Matías: «deberíamos ser claros y decir qué
// aportamos, por qué escoger Syncroniza»). Lo que cambia en la obra, fila por
// fila, y lo que nos diferencia. Solo hechos del producto o con fuente: el
// −12 % viene de la landing de Pedro; no se inventan dichos de clientes.
const CAMBIO = [
  ['Avance', 'Un porcentaje a ojo en una planilla, al cierre de mes.', 'Avance por elemento del modelo, reportado cada semana desde terreno.'],
  ['Valor ganado', 'Se arma a mano, cuando alguien tiene tiempo.', 'SPI, CPI y atraso en días calculados solos en cada corte.'],
  ['Costos', 'Facturas de iConstruye digitadas en otra planilla.', 'Facturas y órdenes de compra imputadas a su centro de costo.'],
  ['Semana de obra', 'Compromisos de palabra, sin seguimiento.', 'Last Planner: responsable, fecha, PPC y causas de no cumplimiento.'],
  ['Terreno', 'Fotos y guías perdidas en chats.', 'Cada foto y cada guía en su elemento y su piso.'],
  ['Gerencia', 'Informes armados a mano para el comité.', 'El estado de cada obra, el mismo día, en el celular.'],
];

const DIFERENCIAS = [
  { titulo: 'Valor ganado de verdad', texto: 'Se calcula con el avance medido en cada corte, anclado a su fecha. No copia la forma del programa: si la obra se atrasa, se ve esa semana.' },
  { titulo: 'Usa lo que su obra ya tiene', texto: 'El programa de MS Project, los modelos de Revit y la cuenta de iConstruye. No hay que remodelar, reprogramar ni cambiar de proveedor.' },
  { titulo: 'Terreno sin fricción', texto: 'El equipo reporta por WhatsApp, como ya lo hace. Sin aplicaciones nuevas ni capacitaciones largas en obra.' },
  { titulo: 'Hecho en Chile, con obra en ejecución', texto: 'Desarrollado junto a una obra real: UF, estados de pago con retención, iConstruye y Last Planner, como se trabaja aquí.' },
];

function PorQue() {
  return (
    <section id="por-que" aria-labelledby="por-que-titulo" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Aparecer as="p" className="sobretitulo">Por qué Syncroniza</Aparecer>
          <Aparecer as="h2" id="por-que-titulo" retraso={60} className="titulo-seccion mt-3">
            Deje de enterarse al cierre de mes.
          </Aparecer>
          <Aparecer as="p" retraso={120} className="bajada mt-5">
            La mayoría de las obras sabe que perdió plata cuando ya no hay nada que hacer. Syncroniza
            pone el avance, el valor ganado y los costos sobre la mesa cada semana, con datos de terreno,
            para decidir a tiempo.
          </Aparecer>
          <Aparecer retraso={180} className="mt-8 flex items-center gap-4 rounded-xl border border-linea bg-niebla px-5 py-4">
            <span className="whitespace-nowrap text-3xl font-semibold tabular-nums text-[#15803D]">−12 %</span>
            <span className="text-[15px] font-medium leading-snug text-tinta-2">promedio en sobrecostos de hormigón</span>
          </Aparecer>
        </div>
        <Aparecer retraso={120} className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-linea bg-white">
            <div className="hidden grid-cols-[9rem_1fr_1fr] border-b border-linea bg-niebla text-[13px] font-semibold uppercase tracking-[0.08em] sm:grid">
              <span className="px-5 py-3 text-tinta-4">&nbsp;</span>
              <span className="px-5 py-3 text-tinta-4">Hoy</span>
              <span className="px-5 py-3 text-marca">Con Syncroniza</span>
            </div>
            <ul className="divide-y divide-linea">
              {CAMBIO.map(([tema, hoy, con]) => (
                <li key={tema} className="grid gap-1 px-5 py-4 sm:grid-cols-[9rem_1fr_1fr] sm:gap-0 sm:p-0">
                  <span className="text-[15px] font-semibold text-tinta sm:px-5 sm:py-4">{tema}</span>
                  <span className="text-[14.5px] leading-relaxed text-tinta-4 line-through decoration-tinta-4/40 sm:px-5 sm:py-4 sm:no-underline">{hoy}</span>
                  <span className="flex gap-2 text-[14.5px] font-medium leading-relaxed text-tinta-2 sm:px-5 sm:py-4">
                    <Check size={16} className="mt-[3px] shrink-0 text-marca" aria-hidden="true" />{con}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Aparecer>
      </div>
      <ul className="mt-16 grid gap-8 border-t border-linea pt-12 sm:grid-cols-2 lg:grid-cols-4">
        {DIFERENCIAS.map((d, i) => (
          <Aparecer as="li" key={d.titulo} retraso={i * 70}>
            <span className="block h-1 w-10 rounded-full bg-marca" aria-hidden="true" />
            <h3 className="mt-5 text-[17px] font-semibold text-tinta">{d.titulo}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-tinta-3">{d.texto}</p>
          </Aparecer>
        ))}
      </ul>
    </section>
  );
}

// Los cuatro procesos de la obra y lo que Syncroniza hace en cada uno (13-dic,
// Matías: «piensa en lo que hacemos y ocupa eso»). Cada paso dice qué entra,
// qué pasa y qué sale; los datos son los de Panorámica o los del producto.
const PROCESO = [
  {
    n: '01', proceso: 'Planificar', metodo: 'BIM 4D',
    texto: 'El programa de MS Project y los modelos IFC se vinculan en el 4D. El visor propone los vínculos por ciclo de hormigonado y la obra se construye primero en el modelo.',
    dato: 'Panorámica: 3.338 elementos en 195 partidas',
  },
  {
    n: '02', proceso: 'Ejecutar', metodo: 'Terreno por WhatsApp',
    texto: 'Fotos, audios y guías de despacho llegan por WhatsApp y quedan en el elemento y el piso que corresponde. Terreno no instala nada ni llena planillas.',
    dato: 'Guías de hormigón leídas automáticamente',
  },
  {
    n: '03', proceso: 'Controlar', metodo: 'Valor ganado',
    texto: 'Cada corte semanal calcula valor planificado, ganado y costo real. SPI, CPI y atraso en días por obra; presupuesto, gastado y proyección por centro de costo.',
    dato: 'Facturas y órdenes de compra desde iConstruye',
  },
  {
    n: '04', proceso: 'Mejorar', metodo: 'Last Planner System',
    texto: 'Compromisos con responsable y fecha, restricciones liberadas antes de que frenen la obra, PPC y causas de no cumplimiento en la reunión semanal.',
    dato: 'Restricciones dictadas desde el chat',
  },
];

function Proceso() {
  return (
    <section aria-labelledby="proceso-titulo" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <div className="max-w-3xl">
        <Aparecer as="p" className="sobretitulo">Cómo trabaja Syncroniza</Aparecer>
        <Aparecer as="h2" id="proceso-titulo" retraso={60} className="titulo-seccion mt-3">
          Los procesos de la obra, digitalizados de punta a punta.
        </Aparecer>
        <Aparecer as="p" retraso={120} className="bajada mt-5">
          Hoy el avance vive en el WhatsApp del jefe de terreno, el programa en un archivo de MS Project y
          los costos en otra planilla. Syncroniza los une: un mismo dato entra una vez en terreno y llega
          al 4D, a la Curva S, a los costos y a la reunión semanal.
        </Aparecer>
      </div>
      <ol className="relative mt-16 grid gap-px overflow-hidden rounded-2xl border border-linea bg-linea md:grid-cols-2 lg:grid-cols-4">
        {PROCESO.map((p, i) => (
          <Aparecer as="li" key={p.n} retraso={i * 90} className="flex flex-col bg-white p-7">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold tabular-nums text-marca">{p.n}</span>
              <span className="rounded-full bg-marca-suave px-2.5 py-1 text-xs font-semibold text-marca">{p.metodo}</span>
            </div>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight text-tinta">{p.proceso}</h3>
            <p className="mt-3 flex-1 text-[15px] leading-relaxed text-tinta-3">{p.texto}</p>
            <p className="mt-6 flex items-start gap-2 border-t border-linea pt-4 text-sm font-medium text-tinta-2">
              <Check size={16} className="mt-[2px] shrink-0 text-marca" aria-hidden="true" />{p.dato}
            </p>
          </Aparecer>
        ))}
      </ol>
    </section>
  );
}


function EnObra() {
  return (
    <section aria-label="En obra hoy" className="border-y border-linea bg-niebla">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-12">
        <Aparecer className="lg:col-span-4">
          <p className="text-sm font-semibold text-tinta-3">En obra hoy</p>
          <img src="/logo-inspira.png" alt="Constructora Inspira" width={900} height={212} className="mt-3 h-8 w-auto" />
          <p className="mt-3 text-[15px] text-tinta-3">Obra Panorámica, cargada completa en Syncroniza.</p>
        </Aparecer>
        <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:col-span-8">
          {PANORAMICA.map((d, i) => (
            <Aparecer key={d.t} retraso={i * 60}>
              <dd className="text-3xl font-semibold tabular-nums tracking-tight text-tinta">{d.n}</dd>
              <dt className="mt-1 text-sm text-tinta-3">{d.t}</dt>
            </Aparecer>
          ))}
        </dl>
      </div>
    </section>
  );
}

// Cada bloque del producto: texto a un lado, la grabación al otro, alternando.
// Si trae varias tomas, unas pestañas chicas cambian el video.
function Bloque({ id, sobretitulo, titulo, bajada, puntos, tomas, cifra, invertido, medio }) {
  const [activa, setActiva] = useState(0);
  const toma = tomas?.[activa];
  return (
    <div id={id} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
      <div className={`lg:col-span-5 ${invertido ? 'lg:order-2' : ''}`}>
        <Aparecer as="p" className="sobretitulo">{sobretitulo}</Aparecer>
        <Aparecer as="h3" retraso={60} className="mt-3 text-2xl font-semibold tracking-tight text-tinta sm:text-[2rem] sm:leading-tight">{titulo}</Aparecer>
        <Aparecer as="p" retraso={100} className="mt-4 text-[17px] leading-relaxed text-tinta-3">{bajada}</Aparecer>
        <Aparecer as="ul" retraso={140} className="mt-6 space-y-3">
          {puntos.map((p) => (
            <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-tinta-2">
              <Check size={18} className="mt-[3px] shrink-0 text-marca" aria-hidden="true" />
              <span>{p}</span>
            </li>
          ))}
        </Aparecer>
        {cifra && (
          <Aparecer retraso={180} className="mt-7 flex items-center gap-4 rounded-xl border border-linea bg-niebla px-5 py-4">
            <span className="whitespace-nowrap text-3xl font-semibold tabular-nums text-[#15803D]">{cifra.valor}</span>
            <span className="text-[15px] font-medium leading-snug text-tinta-2">{cifra.texto}</span>
          </Aparecer>
        )}
      </div>
      <Aparecer retraso={120} className={`lg:col-span-7 ${invertido ? 'lg:order-1' : ''}`}>
        {medio || (
          <>
            {tomas.length > 1 && (
              <div role="tablist" aria-label={`Vistas de ${sobretitulo}`} className="mb-4 flex flex-wrap gap-2">
                {tomas.map((t, i) => (
                  <button
                    key={t.nombre}
                    role="tab"
                    type="button"
                    aria-selected={i === activa}
                    onClick={() => setActiva(i)}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${i === activa ? 'bg-tinta text-white' : 'bg-niebla text-tinta-2 hover:bg-linea'}`}
                  >
                    {t.nombre}
                  </button>
                ))}
              </div>
            )}
            <Marco direccion={toma.direccion} oscuro={toma.oscuro}>
              <Video src={toma.video} poster={toma.poster} etiqueta={`${sobretitulo}: ${toma.nombre}`} />
            </Marco>
          </>
        )}
      </Aparecer>
    </div>
  );
}

// Control de obra: el corazón del día a día (curvas, costos, hormigón,
// terminaciones) y el canal de terreno que lo alimenta. Fondo claro; los
// servicios interactivos vienen después, cada uno en su banda de color.
function ControlDeObra() {
  return (
    <section className="border-t border-linea bg-niebla">
      <div className="mx-auto max-w-6xl space-y-24 px-5 py-24 sm:space-y-28 sm:px-8 sm:py-28">
        <Bloque
          id="plataforma"
          sobretitulo="Valor ganado"
          titulo="Sepa cada semana si la obra gana o pierde plata."
          bajada="El valor ganado se construye con el avance que reporta terreno en cada corte semanal, no con porcentajes a ojo. Valor planificado, valor ganado y costo real sobre el mismo eje: el desvío aparece semanas antes del cierre."
          puntos={[
            'Curva S, SPI, CPI y atraso en días, calculados desde el programa de la obra.',
            'Presupuesto, gastado y resultado proyectado por centro de costo, con facturas y órdenes de compra de iConstruye.',
            'Hormigón despachado versus colocado y terminaciones por unidad.',
          ]}
          tomas={[
            { nombre: 'Curva S', video: '/co/curva-s.mp4', poster: '/co/curva-s.webp', direccion: 'syncronizaco.cl · Curva S' },
            { nombre: 'Costos', video: '/co/costos.mp4', poster: '/co/costos.webp', direccion: 'syncronizaco.cl · Costos' },
            { nombre: 'Avance semanal', video: '/co/semanal.mp4', poster: '/co/semanal.webp', direccion: 'syncronizaco.cl · Avance por semana' },
            { nombre: 'Hormigón', video: '/co/hormigon.mp4', poster: '/co/hormigon.webp', direccion: 'syncronizaco.cl · Hormigón' },
            { nombre: 'Terminaciones', video: '/co/terminaciones.mp4', poster: '/co/terminaciones.webp', direccion: 'syncronizaco.cl · Terminaciones' },
          ]}
        />
        <Bloque
          id="terreno"
          invertido
          sobretitulo="Terreno digital"
          titulo="Sin planillas ni papeles: el terreno reporta por WhatsApp."
          bajada="Fotografías, audios y guías de despacho llegan por WhatsApp y alimentan el avance real, sin instalar nada en terreno."
          puntos={[
            'Fotografías clasificadas por elemento y ubicación.',
            'Audios transcritos y guías de hormigón leídas automáticamente.',
            'Restricciones registradas desde el chat, directo al Last Planner.',
          ]}
          medio={<Terreno />}
        />
      </div>
    </section>
  );
}

// Quién usa Syncroniza y para qué. Sale de la matriz de roles y permisos real
// (por rol y por obra) y de las reglas del producto: el 100 % de una
// terminación solo lo recibe Calidad; los estados de pago llevan retención y folio.
const ROLES = [
  { rol: 'Gerencia', icono: Gauge, texto: 'SPI, CPI y resultado proyectado de cada obra, con el informe semanal en el celular. Sin esperar el cierre de mes.' },
  { rol: 'Administración de obra', icono: FileText, texto: 'Presupuesto por centro de costo, órdenes de compra, estados de pago con retención y las facturas de iConstruye.' },
  { rol: 'Oficina técnica', icono: Layers, texto: 'Programa de MS Project y modelo 4D vinculados, look ahead y restricciones antes de que frenen la obra.' },
  { rol: 'Terreno', icono: Smartphone, texto: 'Reporta por WhatsApp: avance, fotos, guías y restricciones. Los compromisos de la semana le llegan al mismo chat.' },
  { rol: 'Calidad', icono: ClipboardCheck, texto: 'Protocolos con checklist y firma. La recepción al 100 % de cada terminación la da Calidad, no quien la ejecuta.' },
];

function Roles() {
  return (
    <section aria-labelledby="roles-titulo" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Aparecer as="p" className="sobretitulo">Para todo el equipo</Aparecer>
          <Aparecer as="h2" id="roles-titulo" retraso={60} className="titulo-seccion mt-3">Cada rol de la obra, con lo que necesita.</Aparecer>
          <Aparecer as="p" retraso={120} className="bajada mt-5">
            Permisos por rol y por obra: cada persona ve, registra y aprueba solo lo que le corresponde.
          </Aparecer>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-2xl border border-linea bg-linea sm:grid-cols-2 lg:col-span-8">
          {ROLES.map(({ rol, icono: Icono, texto }, i) => (
            <Aparecer as="li" key={rol} retraso={(i % 2) * 70} className={`bg-white p-6 ${i === ROLES.length - 1 ? 'sm:col-span-2' : ''}`}>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-marca-suave text-marca"><Icono size={18} aria-hidden="true" /></span>
                <h3 className="text-[17px] font-semibold text-tinta">{rol}</h3>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-tinta-3">{texto}</p>
            </Aparecer>
          ))}
        </ul>
      </div>
    </section>
  );
}


const ADEMAS = [
  { icono: ClipboardCheck, titulo: 'Terminaciones por unidad', texto: 'Avance por partida y departamento, con observaciones en el plano y código QR en cada puerta.' },
  { icono: Gauge, titulo: 'Salud de obra', texto: 'Plazo, costo, productividad y compromisos en un índice, con alertas tempranas en el celular.' },
  { icono: FileText, titulo: 'Informe semanal', texto: 'Curva S, plazo, costo y compromisos de la semana, enviado al equipo cada viernes.' },
  { icono: Smartphone, titulo: 'En el celular', texto: 'La plataforma se instala como aplicación en Android y iPhone, con las alertas de la obra.' },
  { icono: FolderOpen, titulo: 'Documentación de la obra', texto: 'Planos y documentos por obra, con los permisos de cada persona. El agente los consulta por usted.' },
  { icono: PlayCircle, titulo: 'Tutoriales', texto: 'Cada módulo explicado en menos de un minuto, dentro de la plataforma.', enlace: { href: '/tutoriales', texto: 'Ver los tutoriales' } },
];

function Ademas() {
  return (
    <section aria-label="Además" className="border-t border-linea bg-niebla">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <Encabezado sobretitulo="Además" titulo="Todo lo que la obra necesita controlar." />
        <ul className="mt-10 grid gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {ADEMAS.map(({ icono: Icono, titulo, texto, enlace }, i) => (
            <Aparecer as="li" key={titulo} retraso={(i % 3) * 60} className="flex gap-4 rounded-xl border border-linea bg-white p-4 sm:block sm:p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-marca-suave text-marca">
                <Icono size={20} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-[16px] font-semibold text-tinta sm:mt-4 sm:text-[17px]">{titulo}</h3>
                <p className="mt-1 text-[14.5px] leading-relaxed text-tinta-3 sm:mt-2 sm:text-[15px]">{texto}</p>
                {enlace && (
                  <a href={enlace.href} className="mt-2 inline-flex items-center gap-1 text-[15px] font-semibold text-marca hover:underline sm:mt-3">
                    {enlace.texto} <ArrowRight size={15} aria-hidden="true" />
                  </a>
                )}
              </div>
            </Aparecer>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PASOS = [
  { titulo: 'Se carga lo que ya existe', texto: 'El IFC exportado desde Revit y el XML de MS Project vigentes. Sin remodelar ni reprogramar.' },
  { titulo: 'Se vinculan modelo y programa', texto: 'El visor detecta los ciclos de hormigonado y propone los vínculos. En Panorámica: 3.338 elementos en 195 partidas.' },
  { titulo: 'El terreno reporta por WhatsApp', texto: 'Fotos, audios y guías alimentan el avance real, la Curva S y el informe semanal desde la primera semana.' },
];

function Implementacion() {
  return (
    <section id="implementacion" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Encabezado sobretitulo="Implementación" titulo="Operando en días, no en meses.">
            Se parte con una obra y con los módulos que más le importan. El equipo de terreno no
            instala nada: sigue usando WhatsApp.
          </Encabezado>
          <Aparecer as="ul" retraso={160} className="mt-8 space-y-3">
            {['Piloto acotado a una obra.', 'Implementación por módulo.', 'Desarrollado en Chile, sobre Last Planner System y MS Project.'].map((t) => (
              <li key={t} className="flex gap-3 text-[15px] text-tinta-2">
                <Check size={18} className="mt-[2px] shrink-0 text-marca" aria-hidden="true" />{t}
              </li>
            ))}
          </Aparecer>
        </div>
        <ol className="space-y-4 lg:col-span-7">
          {PASOS.map((p, i) => (
            <Aparecer as="li" key={p.titulo} retraso={i * 80} className="flex gap-5 rounded-xl border border-linea p-6">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tinta text-[15px] font-semibold text-white">{i + 1}</span>
              <div>
                <h3 className="text-[17px] font-semibold text-tinta">{p.titulo}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-tinta-3">{p.texto}</p>
              </div>
            </Aparecer>
          ))}
        </ol>
      </div>
    </section>
  );
}

const PREGUNTAS = [
  ['¿Cómo se calcula el valor ganado?', 'Con el avance que reporta terreno en cada corte semanal, anclado a su fecha. El valor ganado no copia la forma del programa: si la obra se atrasa, la curva lo muestra en la semana en que pasa.'],
  ['¿Maneja estados de pago?', 'Sí. Órdenes de compra con su imputación a centros de costo y estados de pago con anticipo, retención y folio, cruzados con las facturas de iConstruye.'],
  ['¿Hay que remodelar o reprogramar la obra?', 'No. Se usan el modelo IFC exportado desde Revit y el programa de MS Project que la oficina técnica ya tiene vigentes.'],
  ['¿El equipo de terreno tiene que instalar algo?', 'No. Reporta por WhatsApp, como ya lo hace: fotografías, audios y guías de despacho. La plataforma ordena esa información.'],
  ['¿Se integra con iConstruye?', 'Sí. Las facturas y órdenes de compra de iConstruye alimentan el control de costos por centro de costo, sin digitar.'],
  ['¿Se puede partir con un solo módulo?', 'Sí. La implementación es por módulo (por ejemplo, Last Planner o control de hormigón) y el piloto se acota a una obra.'],
  ['¿Quién ve la información?', 'Cada persona ve las obras y los módulos que su rol le permite. Los permisos se administran desde la plataforma.'],
  ['¿Funciona en el celular?', 'Sí. La plataforma se instala como aplicación en Android y iPhone, y el reporte de terreno es por WhatsApp.'],
];

function Preguntas() {
  return (
    <section id="preguntas" className="border-t border-linea bg-niebla">
      <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8 sm:py-28">
        <Encabezado centrado sobretitulo="Preguntas frecuentes" titulo="Antes de partir." />
        <div className="mt-12 divide-y divide-linea rounded-xl border border-linea bg-white">
          {PREGUNTAS.map(([p, r]) => (
            <details key={p} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[16px] font-semibold text-tinta [&::-webkit-details-marker]:hidden">
                {p}
                <ChevronDown size={18} className="shrink-0 text-tinta-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-tinta-3">{r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pie() {
  return (
    <footer className="border-t border-linea">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-[15px] text-tinta-3 sm:flex-row sm:items-center sm:px-8">
        <a href="#inicio" className="flex items-center gap-2.5" aria-label="Syncroniza, volver al inicio">
          <img src="/syncroniza-isotipo.png" alt="" width={24} height={24} className="h-6 w-6" />
          <span className="font-semibold text-tinta">Syncroniza</span>
        </a>
        <nav aria-label="Pie" className="flex flex-wrap gap-x-6 gap-y-2 sm:ml-8">
          <a className="hover:text-tinta" href="#producto">Producto</a>
          <a className="hover:text-tinta" href="/tutoriales">Tutoriales</a>
          <a className="hover:text-tinta" href="#syncroniza-360">Recorrido 360°</a>
          <a className="inline-flex items-center gap-1.5 hover:text-tinta" href="mailto:contacto@syncroniza.cl"><Mail size={15} aria-hidden="true" />contacto@syncroniza.cl</a>
        </nav>
        <p className="sm:ml-auto">Santiago, Chile · © 2026 Syncroniza</p>
      </div>
    </footer>
  );
}

// Pausa de cine antes de las bandas: Panorámica terminada girando en el 4D, a
// sangre. Es la misma obra del héroe, ahora completa y desde todos los lados.
function Giro4D() {
  return (
    <section aria-labelledby="giro-titulo" className="relative flex min-h-[78svh] items-end overflow-hidden bg-[#0B1220] text-white">
      <FondoVideo src="/4d/orbita-final.mp4" srcMovil="/4d/orbita-final-movil.mp4" poster="/4d/orbita-final-final.webp" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/35 to-transparent" />
      <div className="relative mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20">
        <Aparecer as="p" className="text-sm font-semibold uppercase tracking-[0.08em] text-white/70">BIM 4D · Obra Panorámica</Aparecer>
        <Aparecer as="h2" id="giro-titulo" retraso={60} className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl sm:leading-[1.1]">
          Cada pieza del edificio, ligada a su fecha.
        </Aparecer>
        <Aparecer as="p" retraso={120} className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">
          3.338 elementos IFC de 9 modelos, vinculados a las 1.767 tareas del programa de la obra.
        </Aparecer>
        <Aparecer retraso={180} className="mt-8">
          <a href="#herramientas" className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-[15px] font-medium backdrop-blur transition-colors hover:bg-white/20">
            Ver las herramientas del 4D <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
        </Aparecer>
      </div>
    </section>
  );
}

export default function Pagina() {
  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow">Saltar al contenido</a>
      <Nav />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Heroe />
        <EnObra />
        <PorQue />
        <Proceso />
        <MapaSuite />
        <ControlDeObra />
        <Giro4D />
        <Bandas />
        <Roles />
        <Ademas />
        <Implementacion />
        <Preguntas />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}

