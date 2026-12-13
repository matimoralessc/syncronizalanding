import { CheckCheck, FileImage } from 'lucide-react';
import { Aparecer } from './piezas.jsx';

// El canal de terreno: un chat de WhatsApp con el agente Syncroniza. Es la misma
// conversación de ejemplo de la versión anterior (src/anim/escenas/whatsapp.js),
// que copia el formato real del bot: entiende el mensaje, pide confirmación y
// lo deja registrado. Datos de ejemplo, y así se dice en la tarjeta.
const MENSAJES = [
  { de: 'obra', hora: '08:12', texto: 'no llegó el fierro del piso 13, lo ve Juan, para el jueves' },
  { de: 'agente', hora: '08:12', texto: 'Entendí:\nNo llegó el fierro del piso 13\nResponsable: Juan Soto\nCompromiso: jueves 15/10\n\n¿Lo registro? «sí» para guardar, «no» para corregir.' },
  { de: 'obra', hora: '08:13', texto: 'sí' },
  { de: 'agente', hora: '08:13', texto: 'Restricción R-047 registrada. Aparece en el Last Planner de la semana.', destacado: true },
  { de: 'obra', hora: '11:40', guia: true },
  { de: 'agente', hora: '11:40', texto: 'Leí la guía:\nN° 48213 · 7,5 m³ · H-30\nPiso 13 · Losa\n\n¿Está correcta? Responda «sí» para registrarla.' },
];

function Burbuja({ m }) {
  const mia = m.de === 'obra';
  return (
    <div className={`flex ${mia ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[82%] rounded-lg px-3 py-2 text-[14px] leading-snug shadow-sm ${mia ? 'rounded-tr-none bg-[#D9FDD3] text-[#111B21]' : 'rounded-tl-none bg-white text-[#111B21]'}`}>
        {m.guia ? (
          <span className="flex items-center gap-2 text-[#3B4A54]"><FileImage size={18} aria-hidden="true" />Foto de la guía de despacho</span>
        ) : (
          <span className={`whitespace-pre-line ${m.destacado ? 'font-medium text-[#0B6E4F]' : ''}`}>{m.texto}</span>
        )}
        <span className="ml-3 inline-flex translate-y-1 items-center gap-1 float-right text-[11px] text-[#667781]">
          {m.hora}{mia && <CheckCheck size={14} className="text-[#53BDEB]" aria-hidden="true" />}
        </span>
      </div>
    </div>
  );
}

export default function Terreno() {
  return (
    <div className="mx-auto w-full max-w-[420px] overflow-hidden rounded-[28px] border border-linea bg-white shadow-[0_24px_60px_-20px_rgba(16,24,40,0.3)]">
      <div className="flex items-center gap-3 bg-[#F0F2F5] px-4 py-3">
        <img src="/syncroniza-isotipo.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full bg-white p-1" />
        <div>
          <p className="text-[15px] font-semibold text-[#111B21]">Agente Syncroniza</p>
          <p className="text-xs text-[#667781]">Obra y datos de ejemplo</p>
        </div>
      </div>
      <div className="space-y-2 bg-[#EFEAE2] px-3 py-4" role="log" aria-label="Conversación de ejemplo por WhatsApp con el agente Syncroniza">
        {MENSAJES.map((m, i) => (
          <Aparecer key={i} retraso={i * 140}><Burbuja m={m} /></Aparecer>
        ))}
      </div>
    </div>
  );
}
