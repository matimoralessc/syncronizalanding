import { useEffect, useState } from 'react';
import {
  ArrowRight, Check, ChevronDown, ClipboardCheck, FileText, Gauge,
  Mail, PlayCircle, ScanEye, ShieldCheck,
} from 'lucide-react';
import { Aparecer, Encabezado, Marco, Video, IR_A_CONTACTO } from './piezas.jsx';
import Terreno from './Terreno.jsx';
import Contacto from './Contacto.jsx';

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

function Nav() {
  const [conSombra, setConSombra] = useState(false);
  useEffect(() => {
    const alMover = () => setConSombra(window.scrollY > 8);
    alMover();
    window.addEventListener('scroll', alMover, { passive: true });
    return () => window.removeEventListener('scroll', alMover);
  }, []);
  return (
    <header className={`sticky top-0 z-40 border-b bg-white/85 backdrop-blur-md transition-colors duration-200 ${conSombra ? 'border-linea' : 'border-transparent'}`}>
      <nav aria-label="Principal" className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-5 sm:px-8">
        <a href="#inicio" className="flex items-center gap-2.5" aria-label="Syncroniza, volver al inicio">
          <img src="/syncroniza-isotipo.png" alt="" width={28} height={28} className="h-7 w-7" />
          <span className="text-[17px] font-semibold tracking-tight text-tinta">Syncroniza</span>
        </a>
        <ul className="hidden items-center gap-7 text-[15px] text-tinta-2 md:flex">
          <li><a className="transition-colors hover:text-tinta" href="#producto">Producto</a></li>
          <li><a className="transition-colors hover:text-tinta" href="#implementacion">Implementación</a></li>
          <li><a className="transition-colors hover:text-tinta" href="#preguntas">Preguntas</a></li>
        </ul>
        <a href={IR_A_CONTACTO} className="btn-primario ml-auto whitespace-nowrap !px-4 !py-2 text-sm"><span className="sm:hidden">Demostración</span><span className="hidden sm:inline">Solicitar demostración</span></a>
      </nav>
    </header>
  );
}

function Heroe() {
  return (
    <section id="inicio" className="relative overflow-hidden">
      {/* Un velo azul muy suave arriba: da profundidad sin competir con el producto. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,#EAF1FB_0%,rgba(255,255,255,0)_100%)]" />
      <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <Aparecer as="p" className="sobretitulo">Control de obra para constructoras</Aparecer>
          <Aparecer as="h1" retraso={60} className="mt-4 text-4xl font-semibold tracking-tight text-tinta sm:text-[3.4rem] sm:leading-[1.08]">
            Programa, costos y terreno de su obra, en una sola plataforma.
          </Aparecer>
          <Aparecer as="p" retraso={120} className="bajada mx-auto mt-6 max-w-2xl">
            Curva S y valor ganado, costos integrados con iConstruye, Last Planner, modelo 4D y
            reporte de terreno por WhatsApp, sobre los mismos datos de la obra.
          </Aparecer>
          <Aparecer retraso={180} className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={IR_A_CONTACTO} className="btn-primario">
              Solicitar demostración <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a href="#producto" className="btn-secundario">Ver el producto</a>
          </Aparecer>
          <Aparecer as="p" retraso={220} className="mt-5 text-sm text-tinta-4">
            Desarrollado en Chile · Compatible con MS Project, Revit e iConstruye
          </Aparecer>
        </div>

        <Aparecer retraso={260} className="relative mx-auto mt-14 max-w-5xl">
          <Marco direccion="syncronizaco.cl · Curva S">
            <Video src="/co/curva-s.mp4" poster="/co/curva-s.webp" etiqueta="Curva S programada versus real en Syncroniza" />
          </Marco>
          {/* El 4D de Panorámica asoma sobre la plataforma: dos productos, una obra. */}
          <div className="absolute -bottom-10 -right-4 hidden w-[38%] overflow-hidden rounded-xl border-4 border-white shadow-[0_24px_60px_-16px_rgba(16,24,40,0.45)] md:block lg:-right-10">
            <img src="/4d/heroe-final.webp" alt="Modelo 4D de la obra Panorámica con sus grúas, en Syncroniza 4D" width={1920} height={1080} className="block h-auto w-full" />
            <span className="absolute bottom-2 left-2 rounded-md bg-tinta/75 px-2 py-1 text-[11px] font-medium text-white backdrop-blur">Syncroniza 4D · Panorámica</span>
          </div>
        </Aparecer>
      </div>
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
            <span className="text-3xl font-semibold tabular-nums text-[#15803D]">{cifra.valor}</span>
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

function Producto() {
  return (
    <section id="producto" className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <Encabezado centrado sobretitulo="El producto" titulo="Lo que necesita la obra, conectado.">
        Cuatro módulos sobre una sola base de datos: lo que se reporta en terreno mueve el avance,
        el avance mueve la Curva S y los costos, sin planillas de por medio.
      </Encabezado>

      <div className="mt-20 space-y-24 sm:space-y-28">
        <Bloque
          sobretitulo="Costos y avance"
          titulo="Sepa dónde gana y dónde pierde, antes del cierre."
          bajada="Avance programado, real, estados de pago y costo real sobre el mismo eje, actualizado con cada corte semanal."
          puntos={[
            'Curva S, SPI, CPI y atraso en días, calculados desde el programa de la obra.',
            'Presupuesto, gastado y resultado proyectado por centro de costo, con facturas y órdenes de compra de iConstruye.',
            'Informe semanal en PDF al equipo y a la gerencia cada viernes.',
          ]}
          tomas={[
            { nombre: 'Curva S', video: '/co/curva-s.mp4', poster: '/co/curva-s.webp', direccion: 'syncronizaco.cl · Curva S' },
            { nombre: 'Costos', video: '/co/costos.mp4', poster: '/co/costos.webp', direccion: 'syncronizaco.cl · Costos' },
            { nombre: 'Avance semanal', video: '/co/semanal.mp4', poster: '/co/semanal.webp', direccion: 'syncronizaco.cl · Avance por semana' },
          ]}
        />
        <Bloque
          invertido
          sobretitulo="Last Planner"
          titulo="El plan de la semana, cumplido o explicado."
          bajada="Restricciones con responsable, compromiso y fecha, y el cumplimiento de cada semana a la vista de todos."
          puntos={[
            'Tablero semanal de restricciones y su liberación.',
            'PPC, tiempo medio de liberación y causas de no cumplimiento por semana.',
            'Las observaciones del modelo 4D se convierten en restricciones con un clic.',
          ]}
          tomas={[{ nombre: 'Last Planner', video: '/co/last-planner.mp4', poster: '/co/last-planner.webp', direccion: 'syncronizaco.cl · Last Planner' }]}
        />
        <Bloque
          sobretitulo="Modelo 4D"
          titulo="La obra en 4D, antes de construirla."
          bajada="El modelo de Revit y el programa de MS Project vigentes, vinculados: cada elemento aparece en la fecha que le toca."
          puntos={[
            'Hormigón programado versus colocado, con las guías de despacho validadas.',
            'Planificación semanal sobre el modelo, con cubicación de hormigón, moldaje y fierro.',
            'Observaciones ubicadas en el modelo, con fotografía y responsable.',
          ]}
          cifra={{ valor: '−12 %', texto: 'promedio en sobrecostos de hormigón' }}
          tomas={[
            { nombre: 'Hormigón', video: '/4d/herramientas/hormigon.mp4', poster: '/4d/herramientas/hormigon.webp', direccion: 'syncroniza4d.cl · Panorámica', oscuro: true },
            { nombre: 'Cubicación', video: '/4d/herramientas/cubicacion.mp4', poster: '/4d/herramientas/cubicacion.webp', direccion: 'syncroniza4d.cl · Panorámica', oscuro: true },
            { nombre: 'Observaciones', video: '/4d/herramientas/observaciones.mp4', poster: '/4d/herramientas/observaciones.webp', direccion: 'syncroniza4d.cl · Panorámica', oscuro: true },
          ]}
        />
        <Bloque
          invertido
          sobretitulo="Terreno por WhatsApp"
          titulo="El terreno reporta como siempre. La plataforma se actualiza sola."
          bajada="Fotografías, audios y guías de despacho llegan por WhatsApp y alimentan el avance real. El agente Syncroniza responde consultas con los datos vigentes."
          puntos={[
            'Fotografías clasificadas por elemento y ubicación.',
            'Audios transcritos y guías de hormigón leídas automáticamente.',
            'Consultas de avance, costos y restricciones al agente, en WhatsApp o en la plataforma.',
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
  { icono: ScanEye, titulo: 'Recorrido 360°', texto: 'Fotos 360 desde puntos fijos, semana a semana, para comparar sin adivinar.', enlace: { href: '/360', texto: 'Ver la demostración' } },
  { icono: ShieldCheck, titulo: 'Permisos por rol', texto: 'Cada persona ve las obras y los módulos que su rol le permite.' },
  { icono: PlayCircle, titulo: 'Tutoriales', texto: 'Cada módulo explicado en menos de un minuto, dentro de la plataforma.', enlace: { href: '/tutoriales', texto: 'Ver los tutoriales' } },
];

function Ademas() {
  return (
    <section aria-label="Además" className="border-t border-linea bg-niebla">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <Encabezado sobretitulo="Además" titulo="Lo que completa el control de la obra." />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ADEMAS.map(({ icono: Icono, titulo, texto, enlace }, i) => (
            <Aparecer as="li" key={titulo} retraso={(i % 3) * 60} className="rounded-xl border border-linea bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-marca-suave text-marca">
                <Icono size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-[17px] font-semibold text-tinta">{titulo}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-tinta-3">{texto}</p>
              {enlace && (
                <a href={enlace.href} className="mt-3 inline-flex items-center gap-1 text-[15px] font-semibold text-marca hover:underline">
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
        <Encabezado centrado sobretitulo="Preguntas frecuentes" titulo="Lo que suelen preguntar antes de partir." />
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
          <a className="hover:text-tinta" href="/360">Recorrido 360°</a>
          <a className="inline-flex items-center gap-1.5 hover:text-tinta" href="mailto:contacto@syncroniza.cl"><Mail size={15} aria-hidden="true" />contacto@syncroniza.cl</a>
        </nav>
        <p className="sm:ml-auto">Santiago, Chile · © 2026 Syncroniza</p>
      </div>
    </footer>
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
        <Producto />
        <Ademas />
        <Implementacion />
        <Preguntas />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}

