import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

// Piezas comunes de la landing clara (13-dic-2026).

// Un solo IntersectionObserver para toda la página: marca `esta-dentro` y deja
// de mirar. El movimiento lo pone la clase `.aparecer` (index.css).
let observador = null;
function observar(el) {
  if (typeof IntersectionObserver === 'undefined') {
    el.classList.add('esta-dentro');
    return () => {};
  }
  if (!observador) {
    observador = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('esta-dentro');
          observador.unobserve(e.target);
        }
      }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
  }
  observador.observe(el);
  return () => observador?.unobserve(el);
}

export function Aparecer({ as: Tag = 'div', retraso = 0, className = '', children, ...resto }) {
  const ref = useRef(null);
  useEffect(() => (ref.current ? observar(ref.current) : undefined), []);
  return (
    <Tag ref={ref} className={`aparecer ${className}`} style={{ '--revelar-retraso': `${retraso}ms` }} {...resto}>
      {children}
    </Tag>
  );
}

export function Encabezado({ sobretitulo, titulo, children, centrado = false, className = '' }) {
  return (
    <div className={`${centrado ? 'mx-auto text-center' : ''} max-w-[720px] ${className}`}>
      {sobretitulo && <Aparecer as="p" className="sobretitulo">{sobretitulo}</Aparecer>}
      <Aparecer as="h2" retraso={60} className="titulo-seccion mt-3">{titulo}</Aparecer>
      {children && <Aparecer as="p" retraso={120} className="bajada mt-5">{children}</Aparecer>}
    </div>
  );
}

// Marco de navegador para las grabaciones de la plataforma: se entiende al tiro
// que es un software y no una ilustración.
export function Marco({ direccion = 'syncronizaco.cl', oscuro = false, children, className = '' }) {
  return (
    <div className={`overflow-hidden rounded-xl border shadow-[0_24px_60px_-20px_rgba(16,24,40,0.25)] ${oscuro ? 'border-[#1f2633] bg-[#0f141c]' : 'border-linea bg-white'} ${className}`}>
      <div className={`flex items-center gap-2 border-b px-4 py-2.5 ${oscuro ? 'border-[#1f2633]' : 'border-linea bg-niebla'}`}>
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </span>
        <span className={`mx-auto truncate rounded-md px-3 py-0.5 text-xs ${oscuro ? 'bg-[#1a212c] text-[#8a94a6]' : 'bg-white text-tinta-4'}`}>{direccion}</span>
        <span className="w-[42px]" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}

// Video en bucle, sin sonido, que corre solo mientras está en pantalla y se
// puede pausar. Con «reducir movimiento» queda en el póster.
export function Video({ src, poster, etiqueta, ancho = 1280, alto = 720 }) {
  const ref = useRef(null);
  const [corriendo, setCorriendo] = useState(false);
  const pausadoRef = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pausadoRef.current = true; return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !pausadoRef.current) v.play().then(() => setCorriendo(true)).catch(() => setCorriendo(false));
      else if (!e.isIntersecting) { v.pause(); setCorriendo(false); }
    }, { threshold: 0.3 });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  const alternar = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) { pausadoRef.current = false; v.play().then(() => setCorriendo(true)).catch(() => {}); }
    else { pausadoRef.current = true; v.pause(); setCorriendo(false); }
  };

  return (
    <div className="group relative">
      <video key={src} ref={ref} muted loop playsInline preload="none" poster={poster} width={ancho} height={alto} aria-label={etiqueta} className="block h-auto w-full">
        <source src={src} type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={alternar}
        aria-label={corriendo ? `Pausar: ${etiqueta}` : `Reproducir: ${etiqueta}`}
        className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-tinta/70 text-white opacity-0 backdrop-blur transition-opacity duration-200 focus-visible:opacity-100 group-hover:opacity-100"
      >
        {corriendo ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
      </button>
    </div>
  );
}

export const IR_A_CONTACTO = '#contacto';

// Fondo de video a sangre (sección completa): bucle sin sonido que se baja y
// corre solo cuando la sección entra en pantalla. Con «reducir movimiento»
// queda el póster. El teléfono recibe su recorte vertical.
export function FondoVideo({ src, srcMovil, poster, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (v.preload === 'none') { v.preload = 'auto'; v.load(); } v.play().catch(() => {}); }
      else v.pause();
    }, { rootMargin: '200px 0px' });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} aria-hidden="true" muted loop playsInline preload="none" poster={poster}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}>
      {srcMovil && <source src={srcMovil} type="video/mp4" media="(max-width: 767px)" />}
      <source src={src} type="video/mp4" />
    </video>
  );
}
