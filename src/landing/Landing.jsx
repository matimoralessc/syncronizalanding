import { useEffect, useState } from 'react';
import Nav from './Nav.jsx';
import Heroe from './Heroe.jsx';
import PruebaLastPlanner from './PruebaLastPlanner.jsx';
import Herramientas4D from './Herramientas4D.jsx';
import ControlObra from './ControlObra.jsx';
import Terreno from './Terreno.jsx';
import Agente from './Agente.jsx';
import Syncroniza360 from './Syncroniza360.jsx';
import PorQue from './PorQue.jsx';
import Tutoriales from './Tutoriales.jsx';
import { Prueba, FraseCentral, ComoFunciona, Contacto, Pie } from './Secciones.jsx';

// La landing (9-nov-2026, segunda vuelta): «el scroll es muy largo, hay que
// achicar la página y sectorizar mejor». El héroe con el 4D de Panorámica, la
// obra en curso (Inspira), un 4D que se manipula, la suite en pestañas, el
// agente Syncroniza con un chat de prueba, el canal de terreno, por qué
// Syncroniza, cómo se parte y la demo. Lo de la landing publicada de Pedro se
// mantiene: su posicionamiento, la suite, la app de salud de obra, el −12 % de
// hormigón y «Por qué Syncroniza». Las animaciones usan datos de ejemplo.
export default function Landing() {
  const [reducido, setReducido] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const alCambiar = () => setReducido(mq.matches);
    mq.addEventListener('change', alCambiar);
    return () => mq.removeEventListener('change', alCambiar);
  }, []);

  return (
    <>
      <Nav />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Heroe reducido={reducido} />
        <Prueba />
        {/* Syncroniza CO antes del 4D (11-nov-2026): curvas S, costos y
            variaciones son lo que más pesa al decidir. */}
        <ControlObra />
        {/* El Last Planner que se usa en vez de la simulación 4D (16-nov-2026):
            el 4D ya está en el héroe y en sus herramientas. */}
        <PruebaLastPlanner />
        <Herramientas4D />
        <Agente />
        <Syncroniza360 />
        <Terreno />
        <FraseCentral />
        <PorQue />
        <ComoFunciona />
        {/* Después de la implementación, la capacitación que queda en la plataforma. */}
        <Tutoriales />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}
