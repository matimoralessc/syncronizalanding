import { lazy, Suspense } from 'react';
import { ArrowLeft } from 'lucide-react';
import Pagina from './nueva/Pagina.jsx';

// Rutas sin enrutador: son tres y el servidor (Caddyfile) ya devuelve
// index.html para cualquier ruta. La portada es la landing clara; el recorrido
// 360° y los tutoriales salieron de la portada (13-dic-2026) y viven en su
// propia página, con el diseño oscuro que ya tenían. Se cargan aparte para que
// la portada no baje three.js ni los videos de los tutoriales.
const Syncroniza360 = lazy(() => import('./landing/Syncroniza360.jsx'));
const Tutoriales = lazy(() => import('./landing/Tutoriales.jsx'));

function Subpagina({ children }) {
  return (
    <div className="min-h-screen bg-negro text-texto">
      <div className="mx-auto max-w-7xl px-5 pt-6 sm:px-12">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-medium text-texto-2 hover:text-white">
          <ArrowLeft size={16} aria-hidden="true" /> Volver a Syncroniza
        </a>
      </div>
      <Suspense fallback={<div className="py-40 text-center text-texto-3">Cargando…</div>}>{children}</Suspense>
    </div>
  );
}

export default function App() {
  const ruta = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
  if (ruta === '/360') return <Subpagina><Syncroniza360 /></Subpagina>;
  if (ruta === '/tutoriales') return <Subpagina><Tutoriales /></Subpagina>;
  return <Pagina />;
}
