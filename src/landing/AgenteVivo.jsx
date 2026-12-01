import { useEffect, useImperativeHandle, useRef, useState } from 'react';

// El agente Syncroniza en 3D (el mismo del visor 4D, ../agente/escenario.ts).
// Llena el contenedor que lo envuelve. Se baja (three y el modelo) recién
// cuando la sección se acerca a la pantalla; sin WebGL queda el espacio vacío.
// `ref` expone actuar(gesto, pantalla, segundos, luego), pensar(pantalla),
// responder() y gesto(g, segundos).
export default function AgenteVivo({ ref, className = '' }) {
  const canvas = useRef(null);
  const agente = useRef(null);
  const pendiente = useRef(null);
  const [listo, setListo] = useState(false);

  useImperativeHandle(ref, () => {
    // Lo que se pide antes de que cargue se aplica al llegar (sólo lo último).
    const llamar = (f) => (agente.current ? f(agente.current) : (pendiente.current = f));
    return {
      actuar: (g, p, s, l) => llamar((a) => a.actuar(g, p, s, l)),
      pensar: (p) => llamar((a) => a.pensar(p)),
      responder: () => llamar((a) => a.responder()),
      gesto: (g, s) => llamar((a) => a.gesto(g, s)),
    };
  }, []);

  useEffect(() => {
    let vivo = true;
    let creado = null;
    const cerca = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      cerca.disconnect();
      try {
        const { AgenteEnPagina } = await import('../agente/escenario.ts');
        if (!vivo || !canvas.current) return;
        creado = await AgenteEnPagina.crear(canvas.current);
        if (!vivo) { creado.destruir(); return; }
        agente.current = creado;
        pendiente.current?.(creado);
        pendiente.current = null;
        setListo(true);
      } catch (err) {
        console.warn('[agente] sin agente 3D:', err);
      }
    }, { rootMargin: '800px 0px' });
    if (canvas.current) cerca.observe(canvas.current);
    return () => { vivo = false; cerca.disconnect(); creado?.destruir(); agente.current = null; };
  }, []);

  return (
    <canvas ref={canvas} aria-hidden="true"
      className={`block h-full w-full transition-opacity duration-700 ${listo ? 'opacity-100' : 'opacity-0'} ${className}`} />
  );
}
