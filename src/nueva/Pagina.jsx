import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, Check, ChevronDown, ClipboardCheck, FileText, Gauge,
  Mail, PlayCircle, ShieldCheck, Smartphone,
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
  const enlace = abajo ? 'text-bruma hover:text-white' : 'text-white/80 hover:text-white';
  return (
    <header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${abajo ? 'border-white/[0.08] bg-noche/80 backdrop-blur-md' : 'border-transparent bg-gradient-to-b from-black/45 to-transparent'}`}>
      <nav aria-label="Principal" className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-5 sm:px-8">
        <a href="#inicio" className="flex items-center gap-2.5" aria-label="Syncroniza, volver al inicio">
          <img src="/syncroniza-isotipo.png" alt="" width={28} height={28} className="h-7 w-7" />
          <span className={`text-[17px] font-semibold tracking-tight transition-colors text-white`}>Syncroniza</span>
        </a>
        <ul className="hidden items-center gap-6 text-[15px] lg:flex">
          {[['#plataforma', 'Control de obra'], ['#herramientas', '4D'], ['#agente', 'Agente'], ['#syncroniza-360', '360°'], ['#implementacion', 'Implementación']].map(([h, t]) => (
            <li key={h}><a className={`transition-colors ${enlace}`} href={h}>{t}</a></li>
          ))}
        </ul>
        <a href={IR_A_CONTACTO} className={`ml-auto inline-flex items-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors bg-white text-tinta hover:bg-white/90`}>
          <span className="sm:hidden">Demostración</span><span className="hidden sm:inline">Solicitar demostración</span>
        </a>
      </nav>
    </header>
  );
}

// Héroe a pantalla completa sobre el 4D real de Panorámica, grabado cuadro a
// cuadro en calidad de presentación (scripts/estudio-4d, toma fondo_heroe). El
// video corre UNA vez y se queda en el edificio terminado: en bucle saltaría
// de la obra lista al terreno vacío. Con «reducir movimiento» queda la foto
// final. El scroll es libre: nada se ata a la rueda del mouse.
// El héroe, segunda vuelta (13-dic-2026). Matías sobre la primera: «la primera
// parte no me gusta nada». Abría con el terreno vacío bajo un cielo gris y el
// título encima de la obra. Ahora es cine: Panorámica ya levantada, desde el
// lado de la laguna con la fachada al sol, la cámara meciéndose en bucle y la
// obra corrida a la derecha para que el texto quede a la izquierda sin taparla.
function Heroe() {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); }
  }, []);
  return (
    <section id="inicio" className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#0B1220] text-white md:items-center">
      <video
        ref={ref}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/4d/heroe-cine-inicio.webp"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source media="(max-width: 767px)" src="/4d/heroe-cine-movil.mp4" type="video/mp4" />
        <source src="/4d/heroe-cine.mp4" type="video/mp4" />
      </video>
      {/* Velos: el texto se apoya en la izquierda; la obra, a la derecha, queda limpia. */}
      <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(6,10,20,0.88)_0%,rgba(6,10,20,0.62)_32%,rgba(6,10,20,0.12)_58%,rgba(6,10,20,0)_72%)] md:block" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#060A14]/70 to-transparent" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#060A14] via-[#060A14]/70 to-transparent md:h-1/4 md:via-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-32 sm:px-8 md:pb-24">
        <div className="max-w-[34rem]">
          <Aparecer as="p" className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/60">
            Planificación 4D y control de obra
          </Aparecer>
          <Aparecer as="h1" retraso={80} className="mt-5 text-[2.7rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-6xl lg:text-[4.6rem]">
            Su obra, antes de construirla.
            <span className="block text-white/55">Y mientras la construye.</span>
          </Aparecer>
          <Aparecer as="p" retraso={160} className="mt-7 text-lg leading-relaxed text-white/75">
            Modelo 4D, Curva S, costos con iConstruye, Last Planner y reporte de terreno por WhatsApp,
            sobre los mismos datos de la obra.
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
        Obra Panorámica, Constructora Inspira · modelo 4D en Syncroniza
      </p>
    </section>
  );
}

function EnObra() {
  return (
    <section aria-label="En obra hoy" className="border-y border-white/[0.08] bg-noche-2">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-12">
        <Aparecer className="lg:col-span-4">
          <p className="text-sm font-semibold text-bruma-2">En obra hoy</p>
          <img src="/logo-inspira.png" alt="Constructora Inspira" width={900} height={212} className="mt-3 h-8 w-auto brightness-0 invert" />
          <p className="mt-3 text-[15px] text-bruma-2">Obra Panorámica, cargada completa en Syncroniza.</p>
        </Aparecer>
        <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:col-span-8">
          {PANORAMICA.map((d, i) => (
            <Aparecer key={d.t} retraso={i * 60}>
              <dd className="text-3xl font-semibold tabular-nums tracking-tight text-white">{d.n}</dd>
              <dt className="mt-1 text-sm text-bruma-2">{d.t}</dt>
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
        <Aparecer as="h3" retraso={60} className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-[2rem] sm:leading-tight">{titulo}</Aparecer>
        <Aparecer as="p" retraso={100} className="mt-4 text-[17px] leading-relaxed text-bruma-2">{bajada}</Aparecer>
        <Aparecer as="ul" retraso={140} className="mt-6 space-y-3">
          {puntos.map((p) => (
            <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-bruma">
              <Check size={18} className="mt-[3px] shrink-0 text-cielo" aria-hidden="true" />
              <span>{p}</span>
            </li>
          ))}
        </Aparecer>
        {cifra && (
          <Aparecer retraso={180} className="mt-7 flex items-center gap-4 rounded-xl border border-white/[0.08] bg-noche-2 px-5 py-4">
            <span className="text-3xl font-semibold tabular-nums text-[#15803D]">{cifra.valor}</span>
            <span className="text-[15px] font-medium leading-snug text-bruma">{cifra.texto}</span>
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
                    className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${i === activa ? 'bg-white text-tinta' : 'bg-white/[0.06] text-bruma hover:bg-white/10'}`}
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
    <section className="border-t border-white/[0.08] bg-noche-2">
      <div className="mx-auto max-w-6xl space-y-24 px-5 py-24 sm:space-y-28 sm:px-8 sm:py-28">
        <Bloque
          id="plataforma"
          sobretitulo="Control de obra"
          titulo="Sepa dónde gana y dónde pierde, antes del cierre."
          bajada="Avance programado, real, estados de pago y costo real sobre el mismo eje, actualizado con cada corte semanal."
          puntos={[
            'Curva S, SPI, CPI y atraso en días, calculados desde el programa de la obra.',
            'Presupuesto, gastado y resultado proyectado por centro de costo, con facturas y órdenes de compra de iConstruye.',
            'Hormigón despachado versus colocado y terminaciones por unidad.',
          ]}
          cifra={{ valor: '−12 %', texto: 'promedio en sobrecostos de hormigón' }}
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
          sobretitulo="Terreno por WhatsApp"
          titulo="El terreno reporta como siempre. La plataforma se actualiza sola."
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

const ADEMAS = [
  { icono: ClipboardCheck, titulo: 'Terminaciones por unidad', texto: 'Avance por partida y departamento, con observaciones en el plano y código QR en cada puerta.' },
  { icono: Gauge, titulo: 'Salud de obra', texto: 'Plazo, costo, productividad y compromisos en un índice, con alertas tempranas en el celular.' },
  { icono: FileText, titulo: 'Informe semanal', texto: 'Curva S, plazo, costo y compromisos de la semana, enviado al equipo cada viernes.' },
  { icono: Smartphone, titulo: 'En el celular', texto: 'La plataforma se instala como aplicación en Android y iPhone, con las alertas de la obra.' },
  { icono: ShieldCheck, titulo: 'Permisos por rol', texto: 'Cada persona ve las obras y los módulos que su rol le permite.' },
  { icono: PlayCircle, titulo: 'Tutoriales', texto: 'Cada módulo explicado en menos de un minuto, dentro de la plataforma.', enlace: { href: '/tutoriales', texto: 'Ver los tutoriales' } },
];

function Ademas() {
  return (
    <section aria-label="Además" className="border-t border-white/[0.08] bg-noche-2">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <Encabezado sobretitulo="Además" titulo="Lo que completa el control de la obra." />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ADEMAS.map(({ icono: Icono, titulo, texto, enlace }, i) => (
            <Aparecer as="li" key={titulo} retraso={(i % 3) * 60} className="rounded-xl border border-white/[0.08] bg-white/[0.03]/[0.03] p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-cielo/10 text-cielo">
                <Icono size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-[17px] font-semibold text-white">{titulo}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-bruma-2">{texto}</p>
              {enlace && (
                <a href={enlace.href} className="mt-3 inline-flex items-center gap-1 text-[15px] font-semibold text-cielo hover:underline">
                  {enlace.texto} <ArrowRight size={15} aria-hidden="true" />
                </a>
              )}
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
              <li key={t} className="flex gap-3 text-[15px] text-bruma">
                <Check size={18} className="mt-[2px] shrink-0 text-cielo" aria-hidden="true" />{t}
              </li>
            ))}
          </Aparecer>
        </div>
        <ol className="space-y-4 lg:col-span-7">
          {PASOS.map((p, i) => (
            <Aparecer as="li" key={p.titulo} retraso={i * 80} className="flex gap-5 rounded-xl border border-white/[0.08] p-6">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[15px] font-semibold text-tinta">{i + 1}</span>
              <div>
                <h3 className="text-[17px] font-semibold text-white">{p.titulo}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-bruma-2">{p.texto}</p>
              </div>
            </Aparecer>
          ))}
        </ol>
      </div>
    </section>
  );
}

const PREGUNTAS = [
  ['¿Hay que remodelar o reprogramar la obra?', 'No. Se usan el modelo IFC exportado desde Revit y el programa de MS Project que la oficina técnica ya tiene vigentes.'],
  ['¿El equipo de terreno tiene que instalar algo?', 'No. Reporta por WhatsApp, como ya lo hace: fotografías, audios y guías de despacho. La plataforma ordena esa información.'],
  ['¿Se integra con iConstruye?', 'Sí. Las facturas y órdenes de compra de iConstruye alimentan el control de costos por centro de costo, sin digitar.'],
  ['¿Se puede partir con un solo módulo?', 'Sí. La implementación es por módulo (por ejemplo, Last Planner o control de hormigón) y el piloto se acota a una obra.'],
  ['¿Quién ve la información?', 'Cada persona ve las obras y los módulos que su rol le permite. Los permisos se administran desde la plataforma.'],
  ['¿Funciona en el celular?', 'Sí. La plataforma se instala como aplicación en Android y iPhone, y el reporte de terreno es por WhatsApp.'],
];

function Preguntas() {
  return (
    <section id="preguntas" className="border-t border-white/[0.08] bg-noche-2">
      <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8 sm:py-28">
        <Encabezado centrado sobretitulo="Preguntas frecuentes" titulo="Lo que suelen preguntar antes de partir." />
        <div className="mt-12 divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-white/[0.03]">
          {PREGUNTAS.map(([p, r]) => (
            <details key={p} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[16px] font-semibold text-white [&::-webkit-details-marker]:hidden">
                {p}
                <ChevronDown size={18} className="shrink-0 text-bruma-3 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-bruma-2">{r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pie() {
  return (
    <footer className="border-t border-white/[0.08]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-[15px] text-bruma-2 sm:flex-row sm:items-center sm:px-8">
        <a href="#inicio" className="flex items-center gap-2.5" aria-label="Syncroniza, volver al inicio">
          <img src="/syncroniza-isotipo.png" alt="" width={24} height={24} className="h-6 w-6" />
          <span className="font-semibold text-white">Syncroniza</span>
        </a>
        <nav aria-label="Pie" className="flex flex-wrap gap-x-6 gap-y-2 sm:ml-8">
          <a className="hover:text-white" href="#producto">Producto</a>
          <a className="hover:text-white" href="/tutoriales">Tutoriales</a>
          <a className="hover:text-white" href="#syncroniza-360">Recorrido 360°</a>
          <a className="inline-flex items-center gap-1.5 hover:text-white" href="mailto:contacto@syncroniza.cl"><Mail size={15} aria-hidden="true" />contacto@syncroniza.cl</a>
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
        <Aparecer as="p" className="text-sm font-semibold uppercase tracking-[0.08em] text-white/70">Modelo 4D · Obra Panorámica</Aparecer>
        <Aparecer as="h2" id="giro-titulo" retraso={60} className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl sm:leading-[1.1]">
          Cada elemento del modelo, ligado a su tarea del programa.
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
        <MapaSuite />
        <ControlDeObra />
        <Giro4D />
        <Bandas />
        <Ademas />
        <Implementacion />
        <Preguntas />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}

