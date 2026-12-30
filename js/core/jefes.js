// Antagonistas de los niveles de jefe e insignias. Dibujos propios: objetos de obra, no personas.
import { dibujo } from './ui.js';

const trazo = (ancho) => `stroke="#16294d" stroke-width="${ancho}" stroke-linejoin="round" stroke-linecap="round"`;
const B = trazo(4);
const cara = (x, y, vencido, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})" ${B}>${vencido
  ? '<path d="M-24 -8l12 12M-12 -8l-12 12M12 -8l12 12M24 -8l-12 12" fill="none"/><path d="M-14 26q14-12 28 0" fill="none"/>'
  : '<circle cx="-18" cy="0" r="9" fill="#fff"/><circle cx="18" cy="0" r="9" fill="#fff"/><circle cx="-15" cy="2" r="3" fill="#16294d"/><circle cx="15" cy="2" r="3" fill="#16294d"/><path d="M-32 -18l22 8M32 -18l-22 8M-12 24q12-6 24 2" fill="none"/>'}</g>`;
const FIGURAS = {
  auditor: ['El Auditor de Calidad: una lupa con portapapeles', (v) => `<path d="M176 150l54 58" ${trazo(26)}/><path d="M178 152l50 54" stroke="url(#g-madera)" stroke-width="16" stroke-linecap="round"/>
    <circle cx="124" cy="96" r="74" fill="url(#g-marino)" ${B}/><circle cx="124" cy="96" r="58" fill="#dff3ff" ${B}/><path d="M84 74q10-22 32-26" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>${cara(124, 96, v)}
    <g transform="rotate(-8 50 190)"><path d="M14 150h70v84H14z" fill="url(#g-madera)" ${B}/><path d="M22 162h54v64H22z" fill="#fff" ${trazo(2.500)}/><path d="M34 142h30v16H34z" fill="url(#g-acero)" ${B}/><path d="M30 178l6 6 10-12M30 204l6 6 10-12" fill="none" stroke="#2e9e3f" stroke-width="4"/><path d="M52 182h18M52 208h18" ${trazo(3)}/></g>`],
  costos: ['El Superintendente de Costos: una calculadora con casco', (v) => `<rect x="56" y="56" width="136" height="178" rx="16" fill="url(#g-naranja)" ${B}/><rect x="72" y="74" width="104" height="62" rx="8" fill="#d6ecc9" ${B}/>${cara(124, 102, v, 0.9)}
    <g fill="#fff" ${trazo(3)}>${[0, 1, 2].flatMap((f) => [0, 1, 2, 3].map((c) => `<rect x="${72 + c * 27}" y="${148 + f * 26}" width="22" height="20" rx="4"${c === 3 ? ' fill="url(#g-amarillo)"' : ''}/>`)).join('')}</g>
    <path d="M70 58a54 50 0 0 1 108 0z" fill="url(#g-amarillo)" ${B}/><rect x="56" y="50" width="136" height="14" rx="7" fill="url(#g-amarillo)" ${B}/><g ${B}><circle cx="218" cy="204" r="22" fill="url(#g-oro)"/><circle cx="26" cy="208" r="18" fill="url(#g-oro)"/></g><g font-family="Fredoka" font-weight="700" fill="#5c3d00" text-anchor="middle"><text x="218" y="213" font-size="26">$</text><text x="26" y="215" font-size="21">$</text></g>`],
  comision: ['La Comisión de Entrega: un nivel, una carpeta y una llave', (v) => `<g transform="rotate(-6 60 150)"><rect x="8" y="76" width="82" height="150" rx="10" fill="url(#g-azul)" ${B}/><path d="M8 100h82" ${B}/>${cara(49, 148, v, 0.75)}</g>
    <rect x="96" y="40" width="70" height="194" rx="12" fill="url(#g-amarillo)" ${B}/><rect x="108" y="56" width="46" height="26" rx="13" fill="#bfe3a0" ${B}/><circle cx="${v ? 142 : 131}" cy="69" r="7" fill="#f3ffd2" ${trazo(2)}/>${cara(131, 126, v, 0.8)}
    <g transform="rotate(5 210 150)"><circle cx="208" cy="116" r="40" fill="url(#g-oro)" ${B}/><path d="M198 154h20v78h-20zM218 184h20v14h-20zM218 210h16v14h-16z" fill="url(#g-oro)" ${B}/>${cara(208, 114, v, 0.75)}</g>`],
};
export const jefe = (figura, vencido = false) => dibujo('0 0 250 244', FIGURAS[figura][1](vencido), { clase: `jefe-figura${vencido ? ' vencido' : ''}`, etiqueta: FIGURAS[figura][0] });

/** Medalla de jefe. `sigla` es constante del catálogo de niveles. */
export const medalla = (sigla, ganada) => dibujo('0 0 80 100', `<path d="M22 54L12 96l16-8 10 10 6-36zM58 54l10 42-16-8-10 10-6-36z" fill="${ganada ? '#e2503f' : '#aab4c3'}" stroke="#16294d" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="40" cy="38" r="33" fill="${ganada ? 'url(#g-oro)' : '#d5dbe4'}" stroke="#16294d" stroke-width="3.500"/><circle cx="40" cy="38" r="24" fill="${ganada ? '#fff3bd' : '#eef1f5'}" stroke="${ganada ? '#8a5a06' : '#76849a'}" stroke-width="2"/>
  <text x="40" y="47" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="25" fill="${ganada ? '#5c3d00' : '#76849a'}">${sigla}</text>`, { clase: 'medalla' });
