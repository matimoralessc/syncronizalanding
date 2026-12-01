import { useEffect, useImperativeHandle, useRef, useState } from 'react';

// El agente Syncroniza en 3D parado sobre el teléfono del chat (Agente.jsx):
// el mismo del visor 4D. Se baja (three y el modelo) recién cuando la sección
// se acerca a la pantalla; sin WebGL queda el espacio vacío y el chat igual.
// `ref` expone pensar(pantalla), responder() y gesto(g, segundos).
export default function AgenteVivo({ ref }) {
  const canvas = useRef(null);
  const agente = useRef(null);
  const [listo, setListo] = useState(false);

  useImperativeHandle(ref, () => ({
    pensar: (p) => agente.current?.pensar(p),
    responder: () => agente.current?.responder(),
    gesto: (g, s) => agente.current?.gesto(g, s),
  }), []);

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
        setListo(true);
      } catch (err) {
        console.warn('[agente] sin agente 3D:', err);
      }
    }, { rootMargin: '800px 0px' });
    if (canvas.current) cerca.observe(canvas.current);
    return () => { vivo = false; cerca.disconnect(); creado?.destruir(); agente.current = null; };
  }, []);

  return (
    <div className="relative z-10 mx-auto -mb-[10px] flex h-[220px] max-w-[440px] justify-end pr-4 sm:h-[260px]" aria-hidden="true">
      <canvas ref={canvas}
        className={`h-full w-[178px] transition-opacity duration-700 sm:w-[210px] ${listo ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  );
}
