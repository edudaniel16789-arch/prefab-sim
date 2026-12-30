// Íconos e ilustraciones propias en SVG. El marcado es constante: nunca incluye datos del usuario.
import { dibujo } from './ui.js';

const T = 'stroke="#16294d" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const L = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';

const ICONOS = {
  casco: `<path d="M3.500 16.500a8.500 8.500 0 0 1 17 0z" fill="url(#g-amarillo)" ${T}/><path d="M9.600 13V6.400q2.400-1.400 4.800 0V13" fill="#ffe28a" ${T}/><rect x="1.500" y="15.800" width="21" height="3.800" rx="1.900" fill="url(#g-amarillo)" ${T}/>`,
  estrella: `<path d="M12 2.200l3 6.300 6.900.9-5 4.800 1.200 6.800-6.100-3.300L5.900 21l1.200-6.800-5-4.800 6.900-.9z" fill="url(#g-oro)" stroke="#8a5a06" stroke-width="1.500" stroke-linejoin="round"/>`,
  estrellaVacia: `<path d="M12 2.200l3 6.300 6.900.9-5 4.800 1.200 6.800-6.100-3.300L5.900 21l1.200-6.800-5-4.800 6.900-.9z" fill="#cdd5df" stroke="#76849a" stroke-width="1.500" stroke-linejoin="round"/>`,
  candado: `<path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3" fill="none" stroke="#5b6880" stroke-width="2.600"/><rect x="4.500" y="10.500" width="15" height="11" rx="2.600" fill="url(#g-plata)" ${T}/><circle cx="12" cy="15.300" r="1.700" fill="#16294d"/><path d="M12 16v2.600" stroke="#16294d" stroke-width="1.800" stroke-linecap="round"/>`,
  foco: `<path d="M12 2.500a6.800 6.800 0 0 1 4 12.300V17H8v-2.200a6.800 6.800 0 0 1 4-12.300z" fill="#fff3bd" ${T}/><path d="M8.800 19.500h6.400M10 22h4" ${T}/>`,
  reloj: `<circle cx="12" cy="12" r="9" ${L}/><path d="M12 7v5.300l3.500 2" ${L}/>`,
  dias: `<rect x="3" y="5" width="18" height="16" rx="3" fill="#fff" ${T}/><path d="M3 10.500h18V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3z" fill="#e2503f" ${T}/><path d="M8 3v4M16 3v4" ${T}/><path d="M7.500 14h2M11 14h2M14.500 14h2M7.500 17.500h2M11 17.500h2" ${T}/>`,
  dinero: `<rect x="1.800" y="7.500" width="17" height="11" rx="2" fill="#1f7a2e" ${T}/><rect x="5" y="4.500" width="17" height="11" rx="2" fill="url(#g-verde)" ${T}/><circle cx="13.500" cy="10" r="3" fill="#d9f5dc" ${T}/>`,
  calidad: `<path d="M12 2.200l8.500 3v6.500c0 5-3.500 8.300-8.500 10.300-5-2-8.500-5.300-8.500-10.300V5.200z" fill="url(#g-verde)" ${T}/><path d="M8 12l3 3 5.200-5.800" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>`,
  engrane: `<path d="M10.300 2h3.400l.6 2.700 1.800.8 2.400-1.500 2.400 2.400-1.500 2.400.8 1.800 2.700.6v3.400l-2.700.6-.8 1.800 1.500 2.400-2.400 2.400-2.400-1.500-1.800.8-.6 2.700h-3.400l-.6-2.700-1.800-.8-2.400 1.500-2.400-2.400 1.500-2.400-.8-1.800L1 14.600v-3.400l2.700-.6.8-1.800L3 6.400 5.400 4l2.400 1.500 1.800-.8z" fill="url(#g-plata)" ${T}/><circle cx="12" cy="12.500" r="3.200" fill="#fff" ${T}/>`,
  mapa: '<path d="M12 1.800a7.700 7.700 0 0 1 7.700 7.700c0 5.300-7.700 12.700-7.700 12.700S4.300 14.800 4.300 9.500A7.700 7.700 0 0 1 12 1.800z" fill="currentColor"/><circle cx="12" cy="9.500" r="3" fill="#fff"/>',
  barras: '<path d="M3 14h4.500v7H3zM9.700 9h4.600v12H9.700zM16.500 3H21v18h-4.500z" fill="currentColor"/>',
  ayuda: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M8.800 9.300a3.300 3.300 0 1 1 5 2.800c-1.200.8-1.800 1.300-1.800 2.500" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><circle cx="12" cy="17.800" r="1.500" fill="#fff"/>',
  caja: `<path d="M12 2.500l9 4.500v10l-9 4.500L3 17V7z" fill="#a9763f" ${T}/><path d="M3 7l9 4.500L21 7M12 11.500v10" fill="none" ${T}/><path d="M7.500 4.700l9 4.600v3.500" fill="none" stroke="#ffd98a" stroke-width="2"/>`,
  info: '<circle cx="12" cy="12" r="10.500" fill="#1f4f9e"/><path d="M12 11v6" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="7" r="1.800" fill="#fff"/>',
  palomita: `<path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  hecho: '<circle cx="12" cy="12" r="10.500" fill="url(#g-verde)"/><path d="M7 12.500l3.500 3.500L17 8.500" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
  parcial: '<circle cx="12" cy="12" r="10.500" fill="#d08a00"/><path d="M7 12h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  alerta: '<path d="M12 2.500l10.500 18.500H1.500z" fill="url(#g-amarillo)" stroke="#8a5a06" stroke-width="1.500" stroke-linejoin="round"/><path d="M12 9v5.500" stroke="#16294d" stroke-width="2.600" stroke-linecap="round"/><circle cx="12" cy="17.900" r="1.500" fill="#16294d"/>',
  documento: `<path d="M5 2.500h9.500L19.500 7.500v14H5z" fill="#fff" ${T}/><path d="M14.500 2.500v5h5" fill="#cfe0f5" ${T}/><path d="M8 12h8M8 15h8M8 18h5" ${T}/>`,
  jugar: '<path d="M6 3.500l14 8.500-14 8.500z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  volver: `<path d="M20 12H5M11 5l-7 7 7 7" ${L}/>`,
  salir: `<path d="M10 3.500H5.500a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2H10M9 12h11.500M16 7.500l4.500 4.500-4.500 4.500" ${L}/>`,
  reintentar: `<path d="M20 12a8 8 0 1 1-2.500-5.800M20.500 2.500v5h-5" ${L}/>`,
  panel: `<rect x="3" y="3.500" width="18" height="13" rx="2" ${L}/><path d="M8 21h8M12 17v4M7.500 12.500l3-3 2.500 2 3.500-4" ${L}/>`,
  usuario: '<circle cx="12" cy="8" r="4.500" fill="currentColor"/><path d="M3 21.500c0-5 4-7.500 9-7.500s9 2.500 9 7.500z" fill="currentColor"/>',
  sonido: `<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11" ${L}/>`,
  mudo: `<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5" ${L}/>`,
};
export const icono = (nombre, clase = '') => dibujo('0 0 24 24', ICONOS[nombre], { clase: `icono ${clase}` });

/** Degradados compartidos por todas las ilustraciones. Se insertan una sola vez al arrancar. */
export function instalarDegradados() {
  const g = (id, a, b, c = b) => `<linearGradient id="g-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  document.body.append(dibujo('0 0 1 1', `<defs>${[
    g('amarillo', '#ffe27a', '#ffc51a', '#ee9f07'), g('oro', '#fff0a3', '#ffc928', '#e08d04'), g('plata', '#fbfdff', '#c4ccd7', '#8793a4'),
    g('bronce', '#ffd2a3', '#d58a4b', '#96531f'), g('verde', '#63c96f', '#2e9e3f', '#1b6e2a'), g('azul', '#5cb3f5', '#2374c9', '#164a92'),
    g('naranja', '#ffb65c', '#f0801f', '#b94f06'), g('marino', '#3c5c98', '#1f3866', '#122240'), g('concreto', '#e9ecf0', '#bcc4ce', '#8d98a6'),
    g('sombra', '#9aa5b3', '#7a8696', '#5c6878'), g('acero', '#dfe8f1', '#8fa3b8', '#566b82'), g('madera', '#f3cf96', '#d8a05a', '#a86d2c'),
    g('gris', '#e9edf2', '#b5bfcc', '#8593a5'),
  ].join('')}</defs>`, { clase: 'degradados' }));
}

/** Escudo del rango: Oro, Plata, Bronce, o gris si no hay rango. */
export function escudo(rango, clase = '') {
  const tono = { Oro: 'oro', Plata: 'plata', Bronce: 'bronce' }[rango] ?? 'gris';
  return dibujo('0 0 100 112', `<path d="M50 4l42 15v36c0 26-18 42-42 53C26 97 8 81 8 55V19z" fill="url(#g-marino)" stroke="#16294d" stroke-width="4" stroke-linejoin="round"/>
    <path d="M50 14l33 12v29c0 20-14 33-33 42C31 88 17 75 17 55V26z" fill="url(#g-${tono})"/>
    <path d="M50 14l33 12v29c0 20-14 33-33 42z" fill="#16294d" opacity=".12"/>
    <path d="M50 30l7.600 15.600 17.200 2.300-12.600 11.900 3.100 17.100L50 68.600l-15.300 8.300 3.100-17.100-12.600-11.900 17.200-2.300z" fill="#fff" stroke="#16294d" stroke-opacity=".35" stroke-width="2" stroke-linejoin="round"/>`,
  { clase: `escudo ${clase}` });
}

export const copa = () => dibujo('0 0 160 140', `<g fill="none" stroke="#2e8b3d" stroke-width="7" stroke-linecap="round"><path d="M46 118C16 100 10 62 26 30"/><path d="M114 118c30-18 36-56 20-88"/></g>
  <g fill="url(#g-verde)" stroke="#1b6e2a" stroke-width="1.500">${[[24, 34, -30], [14, 54, -10], [14, 76, 12], [22, 96, 35], [38, 112, 55], [136, 34, 30], [146, 54, 10], [146, 76, -12], [138, 96, -35], [122, 112, -55]]
    .map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="13" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>
  <path d="M48 26H34c0 24 8 34 24 36M112 26h14c0 24-8 34-24 36" fill="none" stroke="#c97f06" stroke-width="8"/>
  <path d="M46 14h68v26c0 26-14 40-34 40S46 66 46 40z" fill="url(#g-oro)" stroke="#8a5a06" stroke-width="4" stroke-linejoin="round"/>
  <path d="M56 22v20c0 12 4 20 11 25" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
  <path d="M72 80h16v18H72z" fill="#e08d04" stroke="#8a5a06" stroke-width="4"/><path d="M52 98h56l6 20H46z" fill="url(#g-marino)" stroke="#16294d" stroke-width="4" stroke-linejoin="round"/>
  <path d="M80 28l4.500 9 10 1.400-7.300 7 1.800 9.900-9-4.700-9 4.700 1.800-9.900-7.300-7 10-1.400z" fill="#fff" opacity=".9"/>`, { clase: 'copa' });

/** Logotipo del juego. */
export const logo = () => dibujo('0 0 420 190', `<g transform="rotate(-3 210 110)"><rect x="10" y="62" width="400" height="80" rx="16" fill="url(#g-marino)" stroke="#fff" stroke-width="5"/>
  <text x="210" y="121" text-anchor="middle" class="logo-letras" fill="#fff">PREFAB<tspan fill="#ffc51a">-SIM</tspan></text>
  <path d="M62 136h296l-14 44H76z" fill="url(#g-amarillo)" stroke="#16294d" stroke-width="5" stroke-linejoin="round"/><text x="210" y="168" text-anchor="middle" class="logo-cinta" fill="#16294d">DESAFÍO DE OBRA</text>
  <g transform="translate(88 0)" stroke="#16294d" stroke-width="4.500" stroke-linejoin="round"><path d="M8 58a44 44 0 0 1 88 0z" fill="url(#g-amarillo)"/><path d="M39 40V13q13-8 26 0v27" fill="#ffe28a"/><rect x="-4" y="54" width="112" height="15" rx="7.500" fill="url(#g-amarillo)"/><path d="M20 44a34 34 0 0 1 12-19" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></g></g>`,
{ clase: 'logo', etiqueta: 'PREFAB-SIM: Desafío de Obra' });

/** Bodegón de obra. animo: 'normal' | 'celebra' | 'piensa' */
export const bodegon = (animo = 'normal') => dibujo('0 0 340 260', `<ellipse cx="170" cy="240" rx="150" ry="14" fill="#16294d" opacity=".22"/>
  <g stroke="#16294d" stroke-width="4" stroke-linejoin="round">
  <path d="M42 176h116v58H42zM166 176h116v58H166z" fill="url(#g-concreto)"/><path d="M100 118h124v58H100z" fill="url(#g-concreto)"/>
  <path d="M42 176l12-10h48M282 176l14 8v44l-14 6M224 118l12 8v50" fill="url(#g-sombra)"/></g>
  <g fill="#6d7a8b" opacity=".6"><circle cx="66" cy="200" r="4"/><circle cx="110" cy="214" r="5"/><circle cx="196" cy="206" r="4"/><circle cx="248" cy="196" r="5"/><circle cx="130" cy="146" r="4"/><circle cx="196" cy="150" r="5"/></g>
  <g class="bod-casco" stroke="#16294d" stroke-width="4.500" stroke-linejoin="round"><path d="M106 108a56 56 0 0 1 112 0z" fill="url(#g-amarillo)"/><path d="M146 86V50q16-10 32 0v36" fill="#ffe28a"/><rect x="92" y="103" width="140" height="18" rx="9" fill="url(#g-amarillo)"/><path d="M121 90a44 44 0 0 1 16-25" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/></g>
  <g stroke="#16294d" stroke-width="4" stroke-linejoin="round"><path d="M268 160l16-64h12l16 64z" fill="#ff7a1c"/><path d="M274 138l5-20h22l5 20z" fill="#fff"/><path d="M256 160h68v14h-68z" fill="#d9560c"/></g>
  <g stroke="#16294d" stroke-width="4" stroke-linejoin="round"><path d="M14 196l70-34 12 24-70 34z" fill="url(#g-azul)"/><path d="M30 196l40-19" stroke="#fff" stroke-width="3"/></g>
  ${{ celebra: '<g class="bod-extra"><path d="M50 60l5 11 12 1.500-9 8.500 2 12-10-6-10 6 2-12-9-8.500 12-1.500z" fill="url(#g-oro)"/><path d="M270 30l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="url(#g-oro)"/><circle cx="90" cy="28" r="6" fill="#e2503f"/><circle cx="236" cy="66" r="5" fill="#2e9e3f"/></g>',
    piensa: '<g class="bod-extra" stroke="#16294d" stroke-width="4" stroke-linejoin="round"><path d="M262 12a28 28 0 0 1 16 51v11h-32V63a28 28 0 0 1 16-51z" fill="#fff3bd"/><path d="M250 82h24" /></g>' }[animo] ?? ''}`, { clase: 'bodegon' });

const EDIFICIOS = {
  1: '<path d="M20 34h60v40H20zM80 22h54v52H80z" fill="url(#g-concreto)"/><path d="M134 22l14 9v43h-14z" fill="url(#g-sombra)"/><path d="M30 46h12v12H30zM52 46h12v12H52zM92 36h12v12H92zM112 36h12v12h-12zM96 56h20v18H96z" fill="#3b6fb0"/><path d="M46 20v14M40 20h12l-4-10h-4z" fill="#dff3ff"/>',
  2: '<path d="M14 40l24-14v14l24-14v14l24-14v48H14z" fill="url(#g-concreto)"/><path d="M96 14h16v60H96zM118 22h14v52h-14z" fill="url(#g-plata)"/><path d="M94 12h20M116 20h18" stroke-width="5"/><path d="M24 50h14v10H24zM46 50h14v10H46zM66 54h14v20H66z" fill="#7a4312"/>',
  3: '<path d="M16 72V16h118v56M16 34h118M16 53h118M45 16v56M75 16v56M104 16v56" fill="none" stroke="#dfe5ec" stroke-width="7"/><path d="M16 72V16h118v56M16 34h118M16 53h118M45 16v56M75 16v56M104 16v56" fill="none" stroke-width="2"/><path d="M45 34L75 16M104 53l30-19" stroke="#ffc51a" stroke-width="3"/>',
};
export const edificio = (mundo) => dibujo('0 0 160 78', `<g stroke="#16294d" stroke-width="2.600" stroke-linejoin="round">${EDIFICIOS[mundo]}</g>`, { clase: 'edificio' });
