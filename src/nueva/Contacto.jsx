import { useState } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import { Aparecer } from './piezas.jsx';

// Contacto: el mismo funcionamiento de la versión anterior (sin backend). El
// formulario arma el mensaje y lo abre en WhatsApp o en el correo; el envío lo
// confirma la persona. Mismo número y misma casilla.
const WHATSAPP = '56975114550';
const CORREO = 'contacto@syncroniza.cl';

function Campo({ id, etiqueta, opcional, valor, alCambiar, error, autoComplete }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-tinta-2">
        {etiqueta} {opcional && <span className="font-normal text-tinta-4">(opcional)</span>}
      </label>
      <input
        id={id}
        value={valor}
        onChange={alCambiar}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-tinta outline-none transition-colors placeholder:text-tinta-4 focus:border-marca focus:ring-2 focus:ring-marca/15 ${error ? 'border-[#D92D20]' : 'border-linea'}`}
      />
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-[#D92D20]">{error}</p>}
    </div>
  );
}

export default function Contacto() {
  const [form, setForm] = useState({ nombre: '', empresa: '', obra: '', mensaje: '' });
  const [intentado, setIntentado] = useState(false);
  const campo = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const errores = {
    nombre: form.nombre.trim() === '' ? 'Ingrese su nombre.' : null,
    empresa: form.empresa.trim() === '' ? 'Ingrese el nombre de su empresa.' : null,
  };
  const listo = !errores.nombre && !errores.empresa;

  const cuerpo = () => [
    `Hola, soy ${form.nombre.trim()} de ${form.empresa.trim()}.`,
    form.obra.trim() && `Obra: ${form.obra.trim()}.`,
    'Solicito una demostración de Syncroniza.',
    form.mensaje.trim() && `\n${form.mensaje.trim()}`,
  ].filter(Boolean).join('\n');

  const porWhatsapp = (e) => {
    e.preventDefault();
    setIntentado(true);
    if (!listo) return;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(cuerpo())}`, '_blank', 'noopener,noreferrer');
  };
  const porCorreo = () => {
    setIntentado(true);
    if (!listo) return;
    const asunto = `Demo Syncroniza · ${form.empresa.trim()}`;
    window.location.href = `mailto:${CORREO}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo())}`;
  };

  return (
    <section id="contacto" className="relative overflow-hidden bg-noche">
      {/* Cierre: Panorámica terminada, tenue, detrás del formulario (la misma obra del héroe). */}
      <img src="/4d/orbita-final-final.webp" alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,#0A0F1A_0%,rgba(10,15,26,0.85)_45%,rgba(10,15,26,0.55)_100%)]" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-noche to-transparent" />
      <div className="relative mx-auto grid max-w-6xl gap-14 px-5 py-24 sm:px-8 sm:py-28 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Aparecer as="p" className="text-sm font-semibold uppercase tracking-[0.08em] text-[#8FB4F0]">Demostración</Aparecer>
          <Aparecer as="h2" retraso={60} className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-[2.6rem] sm:leading-[1.15]">
            Veamos su obra en Syncroniza.
          </Aparecer>
          <Aparecer as="p" retraso={120} className="mt-5 text-lg leading-relaxed text-[#B8C1D1]">
            Una sesión de 30 minutos con una obra real en pantalla: avance, costos, Last Planner y
            modelo 4D. Al cierre se define el alcance para su obra.
          </Aparecer>
          <Aparecer as="ul" retraso={180} className="mt-8 space-y-3">
            {['Se importa el programa vigente de MS Project.', 'Piloto acotado a una obra.', 'Sin instalación en terreno: opera sobre WhatsApp.'].map((t) => (
              <li key={t} className="flex gap-3 text-[15px] text-[#D5DBE5]">
                <Check size={18} className="mt-[2px] shrink-0 text-[#8FB4F0]" aria-hidden="true" />{t}
              </li>
            ))}
          </Aparecer>
        </div>

        <Aparecer retraso={120} className="lg:col-span-7">
          <form onSubmit={porWhatsapp} noValidate className="rounded-2xl bg-white p-6 shadow-xl sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo id="nombre" etiqueta="Nombre" autoComplete="name" valor={form.nombre} alCambiar={campo('nombre')} error={intentado && errores.nombre} />
              <Campo id="empresa" etiqueta="Empresa" autoComplete="organization" valor={form.empresa} alCambiar={campo('empresa')} error={intentado && errores.empresa} />
            </div>
            <div className="mt-5">
              <Campo id="obra" etiqueta="Obra" opcional valor={form.obra} alCambiar={campo('obra')} />
            </div>
            <div className="mt-5">
              <label htmlFor="mensaje" className="text-sm font-medium text-tinta-2">
                ¿Qué le interesa controlar? <span className="font-normal text-tinta-4">(opcional)</span>
              </label>
              <textarea
                id="mensaje"
                rows={3}
                value={form.mensaje}
                onChange={campo('mensaje')}
                placeholder="Ej.: el hormigón despachado versus colocado por semana."
                className="mt-1.5 w-full resize-none rounded-lg border border-linea bg-white px-3.5 py-2.5 text-[15px] text-tinta outline-none transition-colors placeholder:text-tinta-4 focus:border-marca focus:ring-2 focus:ring-marca/15"
              />
            </div>
            <button type="submit" className="btn-primario mt-6 w-full">
              <MessageCircle size={18} aria-hidden="true" /> Enviar por WhatsApp
            </button>
            <p className="mt-4 text-center text-sm text-tinta-3">
              ¿Prefiere correo?{' '}
              <button type="button" onClick={porCorreo} className="font-semibold text-marca underline-offset-4 hover:underline">{CORREO}</button>
            </p>
            <p className="mt-1 text-center text-xs text-tinta-4">El mensaje se abre con sus datos; el envío lo confirma usted.</p>
          </form>
        </Aparecer>
      </div>
    </section>
  );
}
