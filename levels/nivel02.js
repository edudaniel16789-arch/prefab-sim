// Nivel 2: El laboratorio a ciegas.
// Presupuesto base: $18,000 (didáctico, no es precio de mercado). Los datos marcados
// `supuesto` se muestran con la etiqueta «Dato supuesto».
import { emparejar } from '../js/core/mecanicas/emparejar.js';
import { preguntas } from '../js/core/mecanicas/preguntas.js';
import { numerico } from '../js/core/mecanicas/numerico.js';
import { ficha } from '../js/core/mecanicas/ficha.js';
import { cadena } from '../js/core/mecanicas/cadena.js';
import { decision } from '../js/core/mecanicas/decision.js';
import { dibujo } from '../js/core/ui.js';

// ───────── Datos (no cambiar sin avisar al docente) ─────────
export const DATOS = {
  presupuestoBase: 18000,
  kgfcm2aMPa: 9.80665 / 100,
  fc: 250, fy: 4200,
  columna: { cargaKg: 45000, lado: 30 },
  calor: { masa: 240, c: 880, dT: 5 },
  techo: { area: 100, irradiancia: 900, blanca: 0.70, oscura: 0.20 },
  kNporTonelada: 9.81,
};

export function calcular(d = DATOS) {
  const absorbida = (r) => (d.techo.area * d.techo.irradiancia * (1 - r)) / 1000;
  const esfuerzo = d.columna.cargaKg / d.columna.lado ** 2;
  return {
    fcMPa: d.fc * d.kgfcm2aMPa, fyMPa: d.fy * d.kgfcm2aMPa,
    esfuerzo, esfuerzoMPa: esfuerzo * d.kgfcm2aMPa,
    calorMJ: (d.calor.masa * d.calor.c * d.calor.dT) / 1e6,
    blanca: absorbida(d.techo.blanca), oscura: absorbida(d.techo.oscura), diferencia: absorbida(d.techo.oscura) - absorbida(d.techo.blanca),
    cargaKN: (d.columna.cargaKg / 1000) * d.kNporTonelada,
    presionKPa: (100 * d.kNporTonelada) / 1000,
    dosMaquinas: 60 + 10 * Math.log10(2),
    equivalente25MPa: 25 / d.kgfcm2aMPa,
  };
}
const C = calcular();

// ───────── Fase 1 ─────────
const aCiegas = {
  prefijo: '1a', ciega: true,
  ayuda: 'Tienes los ojos vendados: solo tacto, oído y pruebas sencillas. Arrastra cada material a su muestra, o toca el material y después la muestra.',
  cierre: 'Reconociste materiales combinando pistas: temperatura al tacto, dureza, textura, peso y sonido. Una sola pista casi nunca basta.',
  etiquetas: [
    { id: 'yeso', nombre: 'Yeso' }, { id: 'ceramica', nombre: 'Cerámica esmaltada' }, { id: 'vidrio', nombre: 'Vidrio' },
    { id: 'madera', nombre: 'Madera de pino' }, { id: 'metal', nombre: 'Metal' }, { id: 'block', nombre: 'Block de concreto' },
  ],
  elementos: [
    { id: 'yeso', titulo: 'Muestra 1', puntos: 17, acepta: ['yeso'], pistas: ['mate', 'liso, algo polvoso', 'se raya con la uña', 'opaco', 'templado', 'ligero'], porque: 'es yeso. Su dureza es de alrededor de 2 en la escala de Mohs: la uña lo raya y deja polvo en los dedos.' },
    { id: 'ceramica', titulo: 'Muestra 2', puntos: 17, acepta: ['ceramica'], pistas: ['brillante', 'lisa', 'no se raya con clavo', 'opaca', 'fría'], porque: 'es cerámica esmaltada. Es dura y fría como el vidrio, pero no deja ver a través de ella.' },
    { id: 'vidrio', titulo: 'Muestra 3', puntos: 17, acepta: ['vidrio'], pistas: ['brillante', 'liso', 'se lee un texto detrás', 'no se raya con clavo', 'frío', 'sonido agudo al golpear'], porque: 'es vidrio. Lo delata la transparencia; su dureza es de alrededor de 5.5.' },
    { id: 'madera', titulo: 'Muestra 4', puntos: 17, acepta: ['madera'], pistas: ['mate', 'textura media con veta', 'se raya con clavo', 'opaca', 'templada', 'ligera'], porque: 'es madera de pino. La veta y la sensación templada la distinguen; el clavo la marca.' },
    { id: 'metal', titulo: 'Muestra 5', puntos: 16, acepta: ['metal'], pistas: ['muy frío al tacto', 'pesado', 'no se raya con la uña', 'opaco', 'suena como campana'], porque: 'es metal. Se siente muy frío porque conduce rápido el calor de la mano, no porque esté a menor temperatura.' },
    { id: 'block', titulo: 'Muestra 6', puntos: 16, acepta: ['block'], pistas: ['mate', 'rugoso', 'no se raya con la uña', 'opaco', 'sonido sordo', 'pesado'], porque: 'es block de concreto. Es rugoso y pesado, y sus poros apagan el sonido.' },
  ],
};

const capacidades = {
  prefijo: '1b',
  opciones: [
    { id: 'carga', texto: 'Capacidad de carga' }, { id: 'termica', texto: 'Capacidad térmica' }, { id: 'acustica', texto: 'Capacidad acústica' },
    { id: 'electro', texto: 'Capacidad electromagnética' }, { id: 'solar', texto: 'Capacidad solar' },
  ],
  casos: [
    { id: 'losa', puntos: 20, correcta: 'carga', texto: 'Hay que elegir una losa para un entrepiso o una azotea.', porque: 'Primero debe soportar su propio peso, a las personas y los equipos.' },
    { id: 'muro', puntos: 20, correcta: 'termica', texto: 'Se compara un muro ligero con un muro masivo que guarda calor.', porque: 'Almacenar no es aislar: el concreto aporta inercia térmica y el poliestireno aporta aislamiento.' },
    { id: 'salas', puntos: 20, correcta: 'acustica', texto: 'Un panel dividirá dos salas de juntas.', porque: 'Lo que importa es cuánto sonido deja pasar de una sala a otra.' },
    { id: 'wifi', puntos: 20, correcta: 'electro', texto: 'Una malla metálica debilita el Wi-Fi y la señal del celular.', porque: 'El metal refleja y bloquea parte de las ondas de radio.' },
    { id: 'techo', puntos: 20, correcta: 'solar', texto: 'Se compara un techo blanco con uno oscuro en una bodega.', porque: 'El color cambia cuánta radiación solar refleja o absorbe la superficie.' },
  ],
  cierre: 'Concepto clave: almacenar no es aislar. El concreto guarda calor y retrasa el cambio de temperatura (inercia); el poliestireno frena su paso (aislamiento).',
};

// ───────── Fase 2 ─────────
const reactivosCalculo = [
  {
    id: '2-1', titulo: 'Concreto: de kgf/cm² a MPa', esperado: C.fcMPa, unidad: 'MPa', unidades: ['kgf/cm²', 'kPa', 'MPa', 'GPa'],
    enunciado: 'Un concreto tiene f’c = 250 kgf/cm². ¿Cuánto es en MPa?', datos: ['f’c = 250 kgf/cm²', '1 kgf = 9.80665 N', '1 cm² = 100 mm²', '1 MPa = 1 N/mm²'],
    diagnosticos: [{ valor: 2451.66, texto: 'Falta pasar cm² a mm²: 1 cm² = 100 mm², así que divide entre 100.' }, { valor: 2550, texto: 'Multiplicaste por 10.2. Para pasar de kg/cm² a MPa se divide.' },
      { valor: 25.49, texto: 'Dividiste entre 9.81. Usa 250 × 9.80665 ÷ 100.' }],
    solucion: ['250 kgf/cm² × (9.80665 N / 1 kgf) × (1 cm² / 100 mm²) = 24.52 N/mm²', '24.52 N/mm² = 24.5 MPa', 'Regla de revisión: MPa ≈ kg/cm² ÷ 10.2'],
    pista: 'Multiplica por 9.80665 para pasar a newtons y divide entre 100 para pasar a mm².',
  },
  {
    id: '2-2', titulo: 'Acero de refuerzo en MPa', esperado: C.fyMPa, unidad: 'MPa', unidades: ['kg/cm²', 'kPa', 'MPa', 'GPa'],
    enunciado: 'La varilla tiene fy = 4,200 kg/cm². ¿Cuánto es en MPa?', datos: ['fy = 4,200 kg/cm²', '1 kg/cm² = 0.0980665 MPa'],
    diagnosticos: [{ valor: 42828, texto: 'Dividiste entre 0.098 en lugar de multiplicar.' }, { valor: 41188, texto: 'Revisa el punto decimal: falta dividir entre 100.' }],
    solucion: ['4,200 × 0.0980665 = 411.9 MPa', 'Revisión rápida: 4,200 ÷ 10.2 ≈ 412 MPa'], pista: 'Es la misma conversión del concreto, con otro número.',
  },
  {
    id: '2-3', titulo: 'Esfuerzo en una columna', esperado: C.esfuerzo, unidad: 'kg/cm²', unidades: ['kg', 'kg/cm²', 'kg/m²', 'cm²'],
    enunciado: '¿Qué esfuerzo actúa en la columna, en kg/cm²?', datos: ['Carga: 45 t = 45,000 kg', 'Sección: 30 × 30 cm'],
    diagnosticos: [{ valor: 1500, texto: 'Dividiste entre un solo lado. El área es 30 × 30 = 900 cm².' }, { valor: 0.05, texto: 'Dividiste toneladas. Convierte primero 45 t a 45,000 kg.' }, { valor: 375, texto: 'Usaste el perímetro (120 cm). Se necesita el área.' }],
    solucion: ['σ = carga ÷ área', '45,000 kg ÷ 900 cm² = 50 kg/cm²', '50 × 0.0980665 = 4.9 MPa', 'Es el esfuerzo que actúa en la columna, no su capacidad de diseño.'], pista: 'Esfuerzo es fuerza entre área. Calcula primero los cm² de la sección.',
  },
  {
    id: '2-4', titulo: 'Calor almacenado en un muro', esperado: C.calorMJ, unidad: 'MJ', unidades: ['MJ', 'MPa', 'MW', 'kg'],
    enunciado: '¿Cuánto calor guarda 1 m² de muro al calentarse 5 °C? Escríbelo en MJ.', datos: ['Muro de concreto de 10 cm: 240 kg por m²', { t: 'Calor específico del concreto: c ≈ 880 J/kg·K', supuesto: true }, 'Aumento de temperatura: 5 °C'],
    formula: 'Q = m × c × ΔT',
    diagnosticos: [{ valor: 1056000, texto: 'Ese es el resultado en joules. Divide entre 1,000,000 para tener MJ.' }, { valor: 1056, texto: 'Ese es el resultado en kJ. Divide entre 1,000 para tener MJ.' }, { valor: 0.2112, texto: 'Falta multiplicar por los 5 °C.' }],
    solucion: ['Q = 240 kg × 880 J/kg·K × 5 K = 1,056,000 J', '1,056,000 J ÷ 1,000,000 = 1.06 MJ', 'El muro guarda ese calor y lo devuelve después: eso es inercia, no aislamiento.'], pista: 'Multiplica los tres datos y pasa de joules a megajoules.',
  },
  {
    id: '2-5', titulo: 'Techo blanco contra techo oscuro', esperado: C.diferencia, unidad: 'kW', unidades: ['kW', 'kWh', 'W/m²', 'MJ'],
    enunciado: '¿Cuántos kW menos absorbe el techo blanco que el oscuro?',
    datos: ['Techo de bodega: 100 m²', { t: 'Irradiancia solar: 900 W/m²', supuesto: true }, { t: 'Reflectancia de la lámina blanca: 0.70', supuesto: true }, { t: 'Reflectancia de la lámina oscura: 0.20', supuesto: true }],
    diagnosticos: [{ valor: 45000, texto: 'Ese es el resultado en watts. Divide entre 1,000.' }, { valor: 27, texto: 'Eso absorbe el techo blanco. Falta la diferencia con el oscuro.' }, { valor: 72, texto: 'Eso absorbe el techo oscuro. Falta la diferencia con el blanco.' }, { valor: 63, texto: 'Eso refleja el techo blanco. Lo absorbido es (1 − reflectancia).' }],
    solucion: ['Absorbida = área × irradiancia × (1 − reflectancia)', 'Blanca: 100 × 900 × 0.30 = 27,000 W = 27 kW', 'Oscura: 100 × 900 × 0.80 = 72,000 W = 72 kW', 'Diferencia: 72 − 27 = 45 kW'],
    extra: ['Es la radiación que absorbe la superficie exterior, no el calor que entra al edificio. Lo que entra depende además del aislamiento.'], pista: 'Lo que no se refleja se absorbe: usa 1 − 0.70 y 1 − 0.20.',
  },
];

// ───────── Fase 3 ─────────
const TONOS = ['Blanco, claro', 'Amarillo, claro', 'Gris, medio', 'Café, oscuro'];
const perceptual = {
  prefijo: '3a', max: 125,
  herramientas: [{ id: 'una', nombre: 'Uña' }, { id: 'clavo', nombre: 'Clavo' }, { id: 'linterna', nombre: 'Linterna inclinada' }, { id: 'texto', nombre: 'Texto detrás' }, { id: 'mano', nombre: 'Mano' }],
  campos: [
    { id: 'color', nombre: 'Color', opciones: TONOS },
    { id: 'brillo', nombre: 'Brillo', opciones: ['Mate', 'Satinado', 'Brillante'], requiere: 'linterna' },
    { id: 'textura', nombre: 'Textura', opciones: ['Lisa', 'Media, con veta', 'Rugosa'], requiere: 'mano' },
    { id: 'dureza', nombre: 'Dureza', opciones: ['Se raya con uña', 'Se raya con clavo', 'No se raya con clavo'], requiere: 'clavo' },
    { id: 'transparencia', nombre: 'Transparencia', opciones: ['Transparente', 'Translúcido', 'Opaco'], requiere: 'texto' },
    { id: 'termica', nombre: 'Al tacto', opciones: ['Fría', 'Templada', 'Caliente'], requiere: 'mano' },
  ],
  muestras: [
    { id: 'A', nombre: 'Muestra A: cerámica esmaltada',
      dibujo: () => dibujo('0 0 260 120', '<path d="M20 20h220v84H20z" fill="#fdfefe" stroke="#16294d" stroke-width="3"/><path d="M20 20h220v84H20z" fill="url(#g-plata)" opacity=".25"/><path d="M130 20v84M20 62h220" stroke="#b7c1cf" stroke-width="4"/><path d="M34 52L62 28M44 56l30-26M146 94l24-22" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'),
      observa: { una: 'La uña resbala: no deja marca.', clavo: 'El clavo resbala y no la raya.', linterna: 'La luz se refleja como en un espejo.', texto: 'No se ve nada del texto.', mano: 'Se siente pareja, sin relieve, y fría.' },
      valores: { color: 'Blanco, claro', brillo: 'Brillante', textura: 'Lisa', dureza: 'No se raya con clavo', transparencia: 'Opaco', termica: 'Fría' } },
    { id: 'B', nombre: 'Muestra B: madera de pino',
      dibujo: () => dibujo('0 0 260 120', '<rect x="20" y="20" width="220" height="84" rx="4" fill="#f4d79b" stroke="#16294d" stroke-width="3"/><g fill="none" stroke="#c9964a" stroke-width="3"><path d="M22 36q60 12 110 0t106 4M22 54q50-10 100 4t116-4M22 74q70 12 120-2t96 6M22 92q60-8 110 0t106-2"/><ellipse cx="172" cy="64" rx="15" ry="8"/><ellipse cx="172" cy="64" rx="7" ry="3"/></g>'),
      observa: { una: 'La uña apenas la marca: hace falta algo más duro.', clavo: 'El clavo deja una raya visible.', linterna: 'La luz se dispersa: no hay reflejo.', texto: 'No se ve nada del texto.', mano: 'Se siente un relieve suave que sigue la veta, y no se siente fría ni caliente.' },
      valores: { color: 'Amarillo, claro', brillo: 'Mate', textura: 'Media, con veta', dureza: 'Se raya con clavo', transparencia: 'Opaco', termica: 'Templada' } },
  ],
  cierre: ['Los sentidos dan pistas rápidas; la medición confirma.', 'El brillo es acabado superficial: no indica resistencia.'],
};

const cadenas = [
  {
    id: '3b-1', max: 42, titulo: 'Convierte 250 kgf/cm² a MPa', pista: 'Para cancelar kgf, esa unidad debe quedar abajo. Para cancelar cm² (que está abajo), debe quedar arriba.',
    inicio: { valor: 250, num: 'kgf', den: 'cm²' }, objetivo: { valor: C.fcMPa, num: 'N', den: 'mm²', texto: '24.5 N/mm² = 24.5 MPa' },
    fracciones: [
      { id: 'kgf', num: [9.80665, 'N'], den: [1, 'kgf'] }, { id: 'cm2', num: [1, 'cm²'], den: [100, 'mm²'] },
      { id: 'kgf-inv', num: [1, 'kgf'], den: [9.80665, 'N'] }, { id: 'cm2-inv', num: [100, 'mm²'], den: [1, 'cm²'] }, { id: 'cm2-mal', num: [1, 'cm²'], den: [10, 'mm²'] },
    ],
    correctas: ['kgf', 'cm2'], solucion: ['250 kgf/cm² × (9.80665 N / 1 kgf) × (1 cm² / 100 mm²) = 24.5 N/mm² = 24.5 MPa', '1 cm² son 100 mm², no 10: cada lado mide 10 mm.'],
  },
  {
    id: '3b-2', max: 42, titulo: 'Convierte 45 t a kN', pista: 'Basta una fracción. Revisa que la escala sea la correcta: una tonelada pesa casi 10 kN.',
    inicio: { valor: 45, num: 't' }, objetivo: { valor: C.cargaKN, num: 'kN', texto: '45 t equivalen a 441.45 kN' },
    fracciones: [{ id: 't', num: [9.81, 'kN'], den: [1, 't'] }, { id: 't-inv', num: [1, 't'], den: [9.81, 'kN'] }, { id: 't-mal', num: [0.981, 'kN'], den: [1, 't'] }, { id: 't-mal2', num: [981, 'kN'], den: [1, 't'] }],
    correctas: ['t'], solucion: ['45 t × (9.81 kN / 1 t) = 441.45 kN'],
  },
  {
    id: '3b-3', max: 41, titulo: 'Convierte 100 kg/m² a kPa', pista: 'Primero pasa kg a N y después N a kN. Recuerda: 1 kN/m² = 1 kPa.',
    inicio: { valor: 100, num: 'kg', den: 'm²' }, objetivo: { valor: C.presionKPa, num: 'kN', den: 'm²', texto: '0.981 kN/m² = 0.981 kPa' },
    fracciones: [
      { id: 'kg', num: [9.81, 'N'], den: [1, 'kg'] }, { id: 'kn', num: [1, 'kN'], den: [1000, 'N'] },
      { id: 'kg-inv', num: [1, 'kg'], den: [9.81, 'N'] }, { id: 'kn-inv', num: [1000, 'N'], den: [1, 'kN'] }, { id: 'kn-mal', num: [1, 'kN'], den: [100, 'N'] },
    ],
    correctas: ['kg', 'kn'], solucion: ['100 kg/m² × (9.81 N / 1 kg) × (1 kN / 1,000 N) = 0.981 kN/m² = 0.981 kPa', 'Aquí kg es kilogramo-fuerza, como se usa en obra.'],
  },
];

// ───────── Fase 4 (montos y días: supuestos didácticos) ─────────
const eventos = [
  {
    id: '4-1', titulo: '«Concreto de 250» contra «concreto de 25»', pista: 'Dos números solo se comparan si están en la misma unidad.',
    situacion: 'Dos proveedores cotizan por teléfono. Uno ofrece «concreto de 250» y el otro «concreto de 25». Ninguno dice la unidad. ¿Qué haces?',
    opciones: [
      { nivel: 'mejor', texto: 'Pedir la unidad y comparar los dos en la misma', efecto: {}, escena: 'documento', consecuencia: 'La comparación queda clara', porque: 'Uno habla en kg/cm² y el otro en MPa: 25 MPa ≈ 255 kg/cm², ligeramente más que 250 kg/cm². Son casi iguales.' },
      { nivel: 'media', texto: 'Elegir el más barato', efecto: { presupuesto: -400, calidad: -10 }, escena: 'riesgo', consecuencia: 'Ahorras, pero no sabes qué compraste', porque: 'Pudo salir bien, porque son casi equivalentes, pero lo decidiste sin comprobar la resistencia.' },
      { nivel: 'mala', texto: 'Elegir el de 250, porque es el número mayor', efecto: { presupuesto: 900, calidad: -20 }, escena: 'costo', consecuencia: 'Sobrecosto de $900 por un número sin unidad', porque: '250 kg/cm² es ligeramente menos que 25 MPa. Un número sin unidad no significa nada.' },
    ],
  },
  {
    id: '4-2', titulo: 'Techo de una bodega con confort', pista: 'Reflejar el sol y frenar el calor son dos tareas distintas.',
    situacion: 'En la bodega trabajará gente todo el día. Hay que elegir la lámina del techo. ¿Qué propones?',
    opciones: [
      { nivel: 'mejor', texto: 'Lámina blanca más aislamiento', efecto: { presupuesto: 600 }, escena: 'fresco', consecuencia: 'La bodega se mantiene fresca', porque: 'La lámina blanca absorbe menos radiación y el aislamiento frena la que sí se absorbe. Resuelves las dos partes.' },
      { nivel: 'media', texto: 'Lámina blanca sin aislamiento', efecto: { presupuesto: 200, calidad: -10 }, escena: 'calor', consecuencia: 'Mejora, pero sigue entrando calor', porque: 'Absorbe 45 kW menos que la oscura en el ejemplo de 100 m², pero lo que absorbe pasa casi directo al interior.' },
      { nivel: 'mala', texto: 'Lámina oscura, por ser más barata', efecto: { presupuesto: -300, calidad: -25 }, escena: 'calor', consecuencia: 'El interior se calienta demasiado', porque: 'Absorbe mucha más radiación y no hay nada que frene el calor. El ahorro se paga en confort y ventilación.' },
    ],
  },
  {
    id: '4-3', titulo: '«Brillante significa resistente»', pista: 'Piensa en qué nos dice el brillo y qué no.',
    situacion: 'El cliente elige el acabado más brillante porque cree que durará más. ¿Qué respondes?',
    opciones: [
      { nivel: 'mejor', texto: 'Explicar que el brillo es acabado y pedir un ensayo o la ficha técnica', efecto: { presupuesto: 250 }, escena: 'documento', consecuencia: 'El cliente decide con datos', porque: 'El brillo solo describe cómo refleja la luz la superficie. La resistencia al desgaste se comprueba con ensayos.' },
      { nivel: 'media', texto: 'Aceptar, si el proveedor da garantía', efecto: { presupuesto: 400, calidad: -8 }, escena: 'costo', consecuencia: 'Hay respaldo, pero no certeza', porque: 'La garantía ayuda si falla, pero no te dice si el material sirve para ese uso.' },
      { nivel: 'mala', texto: 'Aceptar sin revisar', efecto: { tiempo: 1, calidad: -22 }, escena: 'resbalon', consecuencia: 'El acabado se raya en pocas semanas', porque: 'Se confundió apariencia con desempeño. Un acabado brillante puede ser blando o resbaloso.' },
    ],
  },
  {
    id: '4-4', titulo: 'Dos máquinas en el mismo cuarto', pista: 'Los decibeles son una escala logarítmica: no se suman como kilos.',
    situacion: 'En un cuarto habrá dos máquinas iguales. Cada una produce 60 dB. ¿Con qué nivel de ruido diseñas?',
    opciones: [
      { nivel: 'mejor', texto: '63 dB', efecto: {}, escena: 'documento', consecuencia: 'El aislamiento queda bien calculado', porque: 'La suma es logarítmica: duplicar la fuente agrega 10·log₁₀(2) ≈ 3 dB. 60 + 3 = 63 dB.' },
      { nivel: 'media', texto: '60 dB', efecto: { calidad: -8 }, escena: 'ruido', consecuencia: 'El diseño se queda corto', porque: 'La segunda máquina sí agrega ruido: unos 3 dB. No es mucho, pero cuenta para cumplir un límite.' },
      { nivel: 'mala', texto: '120 dB', efecto: { presupuesto: 1500, tiempo: 1, calidad: -10 }, escena: 'costo', consecuencia: 'Aislamiento sobrado y caro', porque: 'Los decibeles no se suman de forma directa. 120 dB se acerca al umbral del dolor.' },
    ],
  },
];

// ───────── Definición del nivel ─────────
export default {
  id: 2,
  version: 'n02-1.0.0',
  objetivoMin: 15,
  costoBase: DATOS.presupuestoBase,
  plazoMaximo: 5,
  indicadores: { presupuesto: DATOS.presupuestoBase, tiempo: 4, calidad: 100 },
  contrato: {
    cliente: 'Laboratorio de una constructora',
    descripcion: 'Llegaron materiales sin etiqueta. Hay que identificarlos, expresar sus propiedades en el sistema correcto de unidades y decidir con criterio.',
    requisitos: ['Identificar seis muestras sin verlas', 'Entregar todos los resultados con su unidad', 'Comparar proveedores en la misma unidad', 'Terminar en 5 días o menos'],
    aviso: 'El presupuesto, los plazos, el calor específico, la irradiancia y las reflectancias son supuestos didácticos. No son normas ni datos de mercado.',
    glosario: 'MPa: megapascal, un newton por cada milímetro cuadrado. Es la unidad del SI para la resistencia de los materiales.',
  },
  pasos: [
    { fase: 'seleccion', puntos: 100, titulo: 'Identifica la muestra a ciegas', pistas: ['Empieza por la muestra que deja leer un texto y por la que suena como campana.'], montar: emparejar(aCiegas) },
    { fase: 'seleccion', puntos: 100, titulo: '¿Qué capacidad manda?', intro: 'Elige la capacidad que decide cada problema.', pistas: ['Pregúntate qué fallaría primero: el peso, la temperatura, el ruido, la señal o el sol.'], montar: preguntas(capacidades) },
    ...reactivosCalculo.map((r) => ({ fase: 'calculo', puntos: 50, titulo: r.titulo, pistas: [r.pista], montar: numerico({ ...r, max: 50 }) })),
    { fase: 'ejecucion', puntos: 125, titulo: 'Llena la ficha perceptual', intro: 'Examina las dos muestras con las herramientas y completa seis campos de cada una.', pistas: ['La dureza se decide con el clavo; el brillo, con la linterna inclinada.'], montar: ficha(perceptual) },
    ...cadenas.map((c) => ({ fase: 'ejecucion', puntos: c.max, titulo: c.titulo, intro: 'Arma la cadena para que se cancelen las unidades que sobran.', pistas: [c.pista], montar: cadena(c) })),
    ...eventos.map((e) => ({ fase: 'decisiones', puntos: 50, titulo: e.titulo, intro: 'Los montos y días de cada consecuencia son supuestos didácticos.', pistas: [e.pista], montar: decision({ ...e, max: 50 }) })),
  ],
  reactivos: {
    ...Object.fromEntries(aCiegas.elementos.map((e) => [`1a-${e.id}`, `A ciegas: ${aCiegas.etiquetas.find((x) => x.id === e.id).nombre}`])),
    ...Object.fromEntries(capacidades.casos.map((c) => [`1b-${c.id}`, `Capacidad que manda: ${c.texto}`])),
    ...Object.fromEntries(reactivosCalculo.map((r) => [r.id, `Cálculo: ${r.titulo}`])),
    ...Object.fromEntries(perceptual.muestras.flatMap((m) => perceptual.campos.map((c) => [`3a-${m.id}-${c.id}`, `Ficha ${m.id}: ${c.nombre.toLowerCase()}`]))),
    ...Object.fromEntries(cadenas.map((c) => [c.id, `Unidades: ${c.titulo}`])),
    ...Object.fromEntries(eventos.map((e) => [e.id, `Decisión: ${e.titulo}`])),
  },
  cierre: {
    frase: 'Un número sin unidad no significa nada.',
    tablas: [
      { titulo: 'Conversiones del laboratorio', encabezados: ['Dato', 'Equivale a', 'Para revisar'],
        filas: [['250 kgf/cm²', '24.5 MPa', '250 ÷ 10.2'], ['4,200 kg/cm²', '411.9 MPa', '4,200 ÷ 10.2'], ['25 MPa', '≈ 255 kg/cm²', '25 × 10.2'], ['45 t', '441.45 kN', '45 × 9.81'], ['100 kg/m²', '0.981 kPa', '≈ 1 kPa']],
        nota: 'Regla de revisión: MPa ≈ kg/cm² ÷ 10.2.' },
      { titulo: 'Cómo se lee cada cálculo', encabezados: ['Cálculo', 'Resultado', 'Lectura correcta'],
        filas: [['Esfuerzo en columna', '50 kg/cm² (4.9 MPa)', 'Es esfuerzo actuante, no capacidad de diseño'], ['Calor almacenado', '1.06 MJ por m²', 'Inercia: lo guarda y lo devuelve después'], ['Techo blanco contra oscuro', '45 kW menos', 'Radiación absorbida afuera, no calor que entra'], ['Dos fuentes de 60 dB', '63 dB', 'La suma es logarítmica']] },
      { titulo: 'Almacenar no es aislar', encabezados: ['', 'Capacidad térmica', 'Aislamiento'], filas: [['Qué hace', 'Guarda calor y retrasa el cambio', 'Frena el paso del calor'], ['Ejemplo', 'Muro de concreto', 'Poliestireno']] },
    ],
    reflexion: '¿Por qué en planos mexicanos siguen apareciendo kg/cm² si el SI es el sistema legal (NOM-008)?',
  },
};
export const PRUEBAS = { aCiegas, capacidades, reactivosCalculo, perceptual, cadenas, eventos };
