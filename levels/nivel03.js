// Nivel 3: La cantera y el diseño.
// Presupuesto base: $95,000 (didáctico, no es precio de mercado). Los coeficientes α son supuestos.
import { clasificar } from '../js/core/mecanicas/clasificar.js';
import { preguntas } from '../js/core/mecanicas/preguntas.js';
import { numerico } from '../js/core/mecanicas/numerico.js';
import { aula } from '../js/core/mecanicas/aula.js';
import { ordenar } from '../js/core/mecanicas/ordenar.js';
import { emparejar } from '../js/core/mecanicas/emparejar.js';
import { decision } from '../js/core/mecanicas/decision.js';
import { reverberacion } from '../js/core/evaluacion.js';
import { calculadora } from '../js/core/calculadora.js';

// ───────── Datos (no cambiar sin avisar al docente) ─────────
const [largo, ancho, alto] = [8, 6, 3];
export const DATOS = {
  presupuestoBase: 95000,
  marmol: 2700, cantera: 2000, espesor: 0.02, areaRecubierta: 30,
  probeta: { seca: 1.800, saturada: 2.070 },
  sala: { volumen: largo * ancho * alto, superficies: { piso: largo * ancho, muros: 2 * (largo + ancho) * alto, techo: largo * ancho } },
  alfas: { piso: 0.02, muros: 0.03, techo: 0.03 }, alfaPlafon: 0.70,
  matriz: {
    pesos: { resbalamiento: 0.35, desgaste: 0.30, limpieza: 0.20, calidez: 0.15 },
    pisos: { 'Cerámica antiderrapante': [5, 5, 5, 2], 'Mármol pulido': [1, 3, 3, 2], Madera: [3, 2, 3, 5] },
  },
};
export function calcular(d = DATOS) {
  const pesos = Object.values(d.matriz.pesos);
  const pesoCantera = d.cantera * d.espesor;
  return {
    pesoMarmol: d.marmol * d.espesor, pesoCantera, cargaTotal: pesoCantera * d.areaRecubierta,
    absorcion: ((d.probeta.saturada - d.probeta.seca) / d.probeta.seca) * 100,
    antes: reverberacion(d.sala, d.alfas), despues: reverberacion(d.sala, { ...d.alfas, techo: d.alfaPlafon }),
    matriz: Object.fromEntries(Object.entries(d.matriz.pisos).map(([k, v]) => [k, v.reduce((t, c, i) => t + c * pesos[i], 0)])),
  };
}
const C = calcular();

// ───────── Fase 1 ─────────
const rocas = {
  prefijo: '1a', puntosPorTarjeta: 12.5,
  ayuda: 'Arrastra cada roca a su grupo, o tócala y después toca el grupo.',
  zonas: [
    { id: 'volcanica', nombre: 'Ígnea volcánica', definicion: 'Lava que enfría rápido, en la superficie' }, { id: 'intrusiva', nombre: 'Ígnea intrusiva', definicion: 'Magma que enfría lento, bajo tierra' },
    { id: 'sedimentaria', nombre: 'Sedimentaria', definicion: 'Capas de fragmentos compactados' }, { id: 'metamorfica', nombre: 'Metamórfica', definicion: 'Roca transformada por presión y temperatura' },
  ],
  tarjetas: [
    { id: 'basalto', zona: 'volcanica', texto: 'Basalto', porque: 'Es lava que enfrió en la superficie. Uso: agregado y adoquín.' },
    { id: 'tezontle', zona: 'volcanica', texto: 'Tezontle', porque: 'Es roca volcánica llena de burbujas de gas. Uso: rellenos y concreto ligero.' },
    { id: 'toba', zona: 'volcanica', texto: 'Toba (cantera)', porque: 'Es ceniza volcánica compactada. Uso: fachadas y molduras.' },
    { id: 'granito', zona: 'intrusiva', texto: 'Granito', porque: 'Es ígneo, pero intrusivo, no volcánico: «ígneas» incluye a las volcánicas. Uso: cubiertas y pisos de alto tránsito.' },
    { id: 'caliza', zona: 'sedimentaria', texto: 'Caliza', porque: 'Se forma por acumulación de carbonato de calcio. Uso: cemento y cal.' },
    { id: 'arenisca', zona: 'sedimentaria', texto: 'Arenisca', porque: 'Son granos de arena cementados. Uso: revestimientos.' },
    { id: 'marmol', zona: 'metamorfica', texto: 'Mármol', porque: 'Es caliza transformada. Uso: pisos y acabados interiores.' },
    { id: 'pizarra', zona: 'metamorfica', texto: 'Pizarra', porque: 'Es arcilla transformada que se separa en láminas. Uso: cubiertas y pisos.' },
  ],
  cierre: 'El origen explica el comportamiento: los poros de la toba y el tezontle, los cristales del granito o las láminas de la pizarra.',
};
const o = (id, texto) => ({ id, texto });
const quejas = {
  prefijo: '1b',
  casos: [
    { id: 'frio', puntos: 20, correcta: 'madera', texto: '«Se siente frío».', opciones: [o('madera', 'Lambrín o plafón de madera, con luz cálida'), o('marmol', 'Piso de mármol pulido'), o('blanca', 'Luz blanca intensa'), o('metal', 'Cancelería de aluminio')], porque: 'La madera se siente templada al tacto y la luz cálida refuerza esa sensación.' },
    { id: 'sucio', puntos: 20, correcta: 'limpio', texto: '«Se siente sucio» (rechazo).', opciones: [o('limpio', 'Acabados fáciles de limpiar'), o('rugoso', 'Muros rugosos con relieve'), o('alfombra', 'Alfombra en todo el salón'), o('oscuro', 'Colores oscuros para que no se note')], porque: 'Una superficie continua y lavable se mantiene limpia. Ocultar la suciedad no la quita.' },
    { id: 'resbala', puntos: 20, correcta: 'antiderrapante', texto: '«Me resbalo» (seguridad).', opciones: [o('antiderrapante', 'Acabado antiderrapante y cantos boleados'), o('pulido', 'Pulir y encerar el piso'), o('brillo', 'Sellador de alto brillo'), o('letrero', 'Solo un letrero de precaución')], porque: 'El acabado reduce los resbalones y los cantos boleados evitan lesiones. El letrero no corrige la causa.' },
    { id: 'eco', puntos: 20, correcta: 'plafon', texto: '«Se oye eco» (calidez).', opciones: [o('plafon', 'Plafón acústico'), o('vidrio', 'Más superficies de vidrio'), o('pintura', 'Pintar los muros de otro color'), o('bocinas', 'Bocinas más potentes')], porque: 'El plafón absorbe parte del sonido que hoy rebota en superficies duras.' },
    { id: 'triste', puntos: 20, correcta: 'color', texto: '«Es un lugar triste».', opciones: [o('color', 'Acentos de color y luz natural'), o('gris', 'Todo en gris uniforme'), o('persianas', 'Cerrar persianas'), o('techo', 'Bajar la altura del techo')], porque: 'El color y la luz natural cambian la percepción del espacio sin cambiar su tamaño.' },
  ],
  cierre: 'Las sensaciones son hipótesis de diseño: cambian con la cultura, el clima y la persona, y se comprueban con los usuarios.',
};

// ───────── Fase 2 ─────────
const superficies = ['Volumen del aula: 8 × 6 × 3 = 144 m³', 'Piso: 48 m²; techo: 48 m²; muros: 84 m²'];
const reactivosCalculo = [
  { id: '2-1', titulo: 'Peso del recubrimiento de mármol', esperado: C.pesoMarmol, unidad: 'kg/m²', unidades: ['kg', 'kg/m', 'kg/m²', 'kg/m³'],
    enunciado: '¿Cuánto pesa cada m² de mármol de 2 cm?', datos: ['Mármol: 2,700 kg/m³', 'Espesor: 2 cm'],
    diagnosticos: [{ valor: 5400, texto: 'Usaste el espesor en centímetros. Conviértelo: 2 cm = 0.02 m.' }, { valor: 540, texto: 'Revisa la conversión: 2 cm son 0.02 m, no 0.2 m.' }],
    solucion: ['Peso por m² = densidad × espesor', '2,700 kg/m³ × 0.02 m = 54 kg/m²', 'Compara: la cantera de 2 cm pesa 2,000 × 0.02 = 40 kg/m²'], pista: 'Pasa el espesor a metros: kg/m³ × m = kg/m².' },
  { id: '2-2', titulo: 'Carga total de la cantera', esperado: C.cargaTotal, unidad: 'kg', unidades: ['kg', 'kg/m', 'kg/m²', 'm²'],
    enunciado: '¿Cuántos kg agregas al recubrir 30 m² con cantera de 2 cm?', datos: ['Cantera de 2 cm: 40 kg/m²', 'Área: 30 m²'],
    diagnosticos: [{ valor: 1620, texto: 'Usaste el peso del mármol (54 kg/m²). La cantera pesa 40 kg/m².' }, { valor: 1.2, texto: 'Ese es el resultado en toneladas. Escríbelo en kg.' }, { valor: 60000, texto: 'Usaste la densidad sin el espesor.' }],
    solucion: ['30 m² × 40 kg/m² = 1,200 kg = 1.2 t'], extra: ['El muro y los anclajes deben revisarse antes de colgar esa carga.'], pista: 'Multiplica el peso de cada m² por los m² que vas a recubrir.' },
  { id: '2-3', titulo: 'Absorción de la toba', esperado: C.absorcion, unidad: '%', unidades: ['%', 'kg', 'kg/m³', 'L'],
    enunciado: '¿Qué porcentaje de agua absorbe la probeta?', datos: ['Masa seca: 1.800 kg', 'Masa saturada: 2.070 kg'], formula: 'Absorción = (saturada − seca) ÷ seca × 100',
    diagnosticos: [{ valor: 13.04, texto: 'Dividiste entre la masa saturada. La referencia es la masa seca.' }, { valor: 0.27, texto: 'Esa es el agua en kg. Divídela entre la masa seca y multiplica por 100.' }, { valor: 0.15, texto: 'Falta multiplicar por 100 para tener porcentaje.' }, { valor: 115, texto: 'Falta restar la masa seca antes de dividir.' }],
    solucion: ['(2.070 − 1.800) ÷ 1.800 × 100 = 0.270 ÷ 1.800 × 100 = 15 %', 'Es alta: en exterior conviene sellador y buen drenaje.'], pista: 'Resta para saber cuánta agua entró y compárala con la masa seca.' },
  { id: '2-4', titulo: 'Reverberación del aula sin tratar', esperado: C.antes, unidad: 's', unidades: ['s', 'dB', 'm²', 'Hz'], apoyo: calculadora,
    enunciado: '¿Cuánto tarda en apagarse el sonido (T), en segundos?', formula: 'T = 0.161 · V ÷ Σ(α · S)',
    datos: [...superficies, { t: 'α del piso: 0.02; α de los muros: 0.03; α de la losa: 0.03', supuesto: true }],
    diagnosticos: [{ valor: 29.27, texto: 'Falta multiplicar por 0.161.' }, { valor: 4.92, texto: 'Esa es la absorción total, Σ(α·S). Falta calcular T.' }, { valor: 0.212, texto: 'Dividiste al revés: arriba va 0.161 · V.' }],
    solucion: ['Σ(α·S) = 48(0.02) + 84(0.03) + 48(0.03) = 4.92 m²', 'T = 0.161 × 144 ÷ 4.92 = 4.71 s', 'Casi 5 segundos: las palabras se enciman y no se entiende al docente.'], pista: 'Primero suma cada área por su α. Después divide 0.161 × 144 entre esa suma.' },
  { id: '2-5', titulo: 'Reverberación con plafón acústico', esperado: C.despues, unidad: 's', unidades: ['s', 'dB', 'm²', 'Hz'], apoyo: calculadora,
    enunciado: 'Cambias la losa aparente por plafón acústico. ¿Cuál es el nuevo T?', formula: 'T = 0.161 · V ÷ Σ(α · S)',
    datos: [...superficies, { t: 'α del piso: 0.02; α de los muros: 0.03; α del plafón acústico: 0.70', supuesto: true }],
    diagnosticos: [{ valor: 0.602, texto: 'Sumaste el plafón sin quitar la losa: el plafón la sustituye.' }, { valor: 37.08, texto: 'Esa es la absorción total. Falta calcular T.' }, { valor: 4.71, texto: 'Ese es el aula sin tratar. Cambia el α del techo a 0.70.' }],
    solucion: ['Σ(α·S) = 48(0.02) + 84(0.03) + 48(0.70) = 37.08 m²', 'T = 0.161 × 144 ÷ 37.08 = 0.63 s'], extra: ['Es un aula vacía, sin ventanas ni muebles. Con personas, el tiempo baja.'], pista: 'Solo cambia un término: el techo pasa de 0.03 a 0.70.' },
];

// ───────── Fase 3 ─────────
const redisenio = {
  prefijo: '3a', sala: DATOS.sala, alfas: DATOS.alfas,
  nota: 'Los coeficientes α son didácticos. El indicador solo cambia con el techo; el piso y los muros conservan sus α de 0.02 y 0.03.',
  zonas: [
    { id: 'piso', nombre: 'Piso', max: 40, opciones: [
      { id: 'ceramico', nombre: 'Cerámico con acabado no pulido', puntos: 40, color: '#d9b48a', porque: 'Resiste el uso diario, se limpia fácil y no resbala.' },
      { id: 'granito', nombre: 'Granito con acabado no pulido', puntos: 40, color: '#b9bcc4', porque: 'Soporta alto tránsito y el acabado sin pulir da agarre.' },
      { id: 'madera', nombre: 'Duela de madera', puntos: 20, color: '#d8a05a', porque: 'Es cálida, pero se desgasta y pide más mantenimiento en un aula.' },
      { id: 'pulido', nombre: 'Mármol pulido', puntos: 0, color: '#f3f4f7', porque: 'Pulido es resbaloso, sobre todo mojado: mala elección para un aula.' }] },
    { id: 'muros', nombre: 'Muros', max: 40, opciones: [
      { id: 'modelo', nombre: 'Pintura clara, un muro de acento y lambrín de madera tratado', puntos: 40, color: '#f5dfae', porque: 'La pintura clara reparte la luz, el acento da identidad y el lambrín aporta calidez.' },
      { id: 'clara', nombre: 'Solo pintura clara', puntos: 20, color: '#fbf3dd', porque: 'Mejora la luz, pero no resuelve la sensación fría.' },
      { id: 'oscuro', nombre: 'Concreto aparente oscuro', puntos: 0, color: '#6d7a8b', porque: 'Absorbe luz y refuerza el ambiente frío del que se quejan.' }] },
    { id: 'techo', nombre: 'Plafón', max: 45, opciones: [
      { id: 'acustico', nombre: 'Plafón acústico', puntos: 45, color: '#e8f1fb', alfa: DATOS.alfaPlafon, porque: 'Con α de 0.70 el tiempo de reverberación baja de 4.71 s a 0.63 s.' },
      { id: 'losa', nombre: 'Dejar la losa aparente', puntos: 0, color: '#aab3bf', alfa: DATOS.alfas.techo, porque: 'El eco sigue igual: 4.71 s.' },
      { id: 'pintada', nombre: 'Pintar la losa de color claro', puntos: 0, color: '#f0f2f5', alfa: DATOS.alfas.techo, porque: 'Mejora la luz, pero la superficie sigue dura y el eco no cambia.' }] },
  ],
  cierre: 'Primero los requisitos (seguridad, limpieza y acústica) y al final la estética. Las tres zonas trabajan juntas.',
};
const cantera = {
  id: '3b-orden', max: 90,
  pasos: [
    { texto: 'Extracción', porque: 'Se separan los bloques del banco.' }, { texto: 'Corte', porque: 'El bloque se rebana al espesor pedido.' }, { texto: 'Labrado', porque: 'Se da forma y acabado a cada pieza.' },
    { texto: 'Selección', porque: 'Se descartan piezas con grietas o tonos distintos.' }, { texto: 'Transporte', porque: 'Viaja protegida para no despostillarse.' }, { texto: 'Colocación con anclaje o adhesivo', porque: 'Se fija a un muro revisado para ese peso.' },
  ],
  pregunta: '¿Dónde se pierde más material? Compara el tamaño del bloque que sale del banco con el de la pieza terminada y comenta tu respuesta en clase.',
};
const ciclo = {
  prefijo: '3b-ciclo', fijo: true, ayuda: 'Conecta cada proceso con la roca que produce.',
  etiquetas: [{ id: 'ignea', nombre: '→ Ígnea' }, { id: 'sedimentaria', nombre: '→ Sedimentaria' }, { id: 'metamorfica', nombre: '→ Metamórfica' }],
  elementos: [
    { id: 'magma', titulo: 'Magma que enfría', puntos: 12, acepta: ['ignea'], porque: 'al solidificarse forma roca ígnea, como el basalto o el granito.' },
    { id: 'fragmentos', titulo: 'Fragmentos que se compactan', puntos: 12, acepta: ['sedimentaria'], porque: 'las capas se unen y forman roca sedimentaria, como la arenisca.' },
    { id: 'presion', titulo: 'Roca previa con presión y temperatura', puntos: 11, acepta: ['metamorfica'], porque: 'se transforma sin fundirse, como la caliza que pasa a mármol.' },
  ],
  cierre: 'Es un ciclo: cualquier roca puede erosionarse, enterrarse, transformarse o fundirse de nuevo.',
};

// ───────── Fase 4 (montos y días: supuestos didácticos) ─────────
const M = DATOS.matriz;
const eventos = [
  { id: '4-1', titulo: 'El piso del aula', pista: 'Multiplica cada calificación por su peso y suma. El resbalamiento pesa más.',
    situacion: 'Con esta matriz ponderada, ¿qué piso propones para el aula?',
    tabla: { encabezados: ['Criterio (peso)', ...Object.keys(M.pisos)],
      filas: Object.entries(M.pesos).map(([k, p], i) => [`${k[0].toUpperCase()}${k.slice(1)} (${p.toFixed(2)})`, ...Object.values(M.pisos).map((v) => String(v[i]))]),
      nota: 'Las calificaciones van de 1 a 5 y son supuestas: cambian con el producto.' },
    opciones: [
      { nivel: 'mejor', texto: 'Cerámica antiderrapante', efecto: {}, escena: 'piso', consecuencia: 'Piso seguro y fácil de mantener (4.55)', porque: '0.35(5) + 0.30(5) + 0.20(5) + 0.15(2) = 4.55. La calidez que le falta se compensa con lambrín, luz cálida y color.' },
      { nivel: 'media', texto: 'Madera', efecto: { presupuesto: 6000, calidad: -8 }, escena: 'costo', consecuencia: 'Cálido, pero con más mantenimiento (3.00)', porque: '0.35(3) + 0.30(2) + 0.20(3) + 0.15(5) = 3.00. Gana en calidez, pero pierde en desgaste.' },
      { nivel: 'mala', texto: 'Mármol pulido', efecto: { presupuesto: 14000, calidad: -25 }, escena: 'resbalon', consecuencia: 'Los alumnos se resbalan (2.15)', porque: '0.35(1) + 0.30(3) + 0.20(3) + 0.15(2) = 2.15. Falla en el criterio de mayor peso.' }] },
  { id: '4-2', titulo: 'Limpieza con ácido', pista: 'La caliza y el mármol son carbonato de calcio.',
    situacion: 'El personal quiere quitar manchas de un piso de caliza y mármol con un producto ácido. ¿Qué indicas?',
    opciones: [
      { nivel: 'mejor', texto: 'No usar ácidos: limpiar con un producto neutro para piedra', efecto: { presupuesto: 300 }, escena: 'piso', consecuencia: 'El piso conserva su acabado', porque: 'Los ácidos reaccionan con el carbonato de calcio de la caliza y el mármol y disuelven la superficie.' },
      { nivel: 'media', texto: 'Diluirlo mucho antes de usarlo', efecto: { presupuesto: 1500, calidad: -12 }, escena: 'resbalon', consecuencia: 'El brillo se pierde poco a poco', porque: 'Diluido reacciona más lento, pero sigue atacando la piedra en cada limpieza.' },
      { nivel: 'mala', texto: 'Usarlo como viene', efecto: { presupuesto: 7000, tiempo: 2, calidad: -25 }, escena: 'resbalon', consecuencia: 'Superficie quemada y opaca', porque: 'El ácido corroe la piedra al contacto. Hay que volver a pulir o cambiar piezas.' }] },
  { id: '4-3', titulo: 'Toba en la fachada exterior', pista: 'Recuerda la absorción de 15 % que calculaste.',
    situacion: 'La fachada llevará toba, con absorción de 15 %. ¿Cómo la proteges de la lluvia?',
    opciones: [
      { nivel: 'mejor', texto: 'Sellador y buen drenaje', efecto: { presupuesto: 1500 }, escena: 'documento', consecuencia: 'La fachada resiste la temporada de lluvias', porque: 'El sellador reduce el agua que entra y el drenaje evita que se quede acumulada.' },
      { nivel: 'media', texto: 'Solo sellador', efecto: { presupuesto: 900, calidad: -10 }, escena: 'humedad', consecuencia: 'Aparecen manchas en la base', porque: 'El sellador se desgasta y, sin drenaje, el agua estancada termina por entrar.' },
      { nivel: 'mala', texto: 'Dejarla sin protección: es piedra y toda piedra es impermeable', efecto: { presupuesto: 5500, tiempo: 1, calidad: -22 }, escena: 'humedad', consecuencia: 'Humedad y piezas dañadas', porque: 'No toda piedra es impermeable: esta absorbe 15 % de su masa en agua.' }] },
  { id: '4-4', titulo: '1.2 t de cantera sobre un muro existente', pista: 'Alguien tiene que comprobar que el muro soporta ese peso.',
    situacion: 'Los 30 m² de cantera agregan 1.2 t a un muro que ya existe. El proveedor quiere instalar hoy. ¿Qué haces?',
    opciones: [
      { nivel: 'mejor', texto: 'Revisar el muro y los anclajes, y pedir ensayo y ficha del banco antes de aprobar', efecto: { presupuesto: 1800, tiempo: 1 }, escena: 'documento', consecuencia: 'Se instala con respaldo', porque: 'La cantera de Jalisco no sirve para todo: varía entre bancos. El ensayo y la ficha respaldan la que vas a colocar.' },
      { nivel: 'media', texto: 'Revisar solo los anclajes', efecto: { presupuesto: 700, calidad: -12 }, escena: 'riesgo', consecuencia: 'Queda la duda sobre el muro', porque: 'El anclaje puede ser bueno y fallar el muro que lo sostiene.' },
      { nivel: 'mala', texto: 'Instalar de inmediato', efecto: { presupuesto: 6000, tiempo: 3, calidad: -25 }, escena: 'grieta', consecuencia: 'El muro se agrieta', porque: 'Se agregó más de una tonelada sin comprobar nada. Hay que retirar y reparar.' }] },
];

export default {
  id: 3,
  version: 'n03-1.0.0',
  objetivoMin: 15,
  costoBase: DATOS.presupuestoBase,
  plazoMaximo: 20,
  indicadores: { presupuesto: DATOS.presupuestoBase, tiempo: 15, calidad: 100 },
  contrato: {
    cliente: 'Escuela con un aula por rediseñar',
    descripcion: 'El aula mide 8 × 6 × 3 m. Tiene eco, piso resbaloso y ambiente frío. Como residente, propones materiales pétreos y acabados que funcionen y se sientan bien.',
    requisitos: ['Que se entienda la voz del docente', 'Piso que no resbale', 'Acabados fáciles de limpiar', 'Ambiente más cálido', 'Terminar en 20 días o menos'],
    aviso: 'El presupuesto, los plazos, los coeficientes α y las calificaciones de la matriz son supuestos didácticos. No son normas ni datos de mercado.',
    glosario: 'Tiempo de reverberación: segundos que tarda el sonido en apagarse. α: parte del sonido que absorbe una superficie, de 0 a 1.',
  },
  pasos: [
    { fase: 'seleccion', puntos: 100, titulo: 'Clasifica la roca', pistas: ['El tezontle y el basalto vienen de volcanes. El mármol fue caliza.'], montar: clasificar(rocas) },
    { fase: 'seleccion', puntos: 100, titulo: 'De la queja al recurso de diseño', intro: 'Elige el recurso que atiende la causa de cada queja.', pistas: ['Descarta lo que solo disimula el problema.'], montar: preguntas(quejas) },
    ...reactivosCalculo.map((r) => ({ fase: 'calculo', puntos: 50, titulo: r.titulo, pistas: [r.pista], montar: numerico({ ...r, max: 50 }) })),
    { fase: 'ejecucion', puntos: 125, titulo: 'Rediseña el aula', intro: 'Elige piso, muros y plafón. Observa cómo cambia el tiempo de reverberación.', pistas: ['Revisa las quejas: eco, resbalones y frío. Cada zona atiende una.'], montar: aula(redisenio) },
    { fase: 'ejecucion', puntos: 90, titulo: 'De la cantera a la obra', intro: 'Ordena los seis pasos, del primero al último.', pistas: ['Las piezas se seleccionan ya labradas, antes de viajar.'], montar: ordenar(cantera) },
    { fase: 'ejecucion', puntos: 35, titulo: 'El ciclo de las rocas', pistas: ['Metamórfica significa «que cambió de forma».'], montar: emparejar(ciclo) },
    ...eventos.map((e) => ({ fase: 'decisiones', puntos: 50, titulo: e.titulo, intro: 'Los montos y días de cada consecuencia son supuestos didácticos.', pistas: [e.pista], montar: decision({ ...e, max: 50 }) })),
  ],
  reactivos: {
    ...Object.fromEntries(rocas.tarjetas.map((t) => [`1a-${t.id}`, `Roca: ${t.texto}`])), ...Object.fromEntries(quejas.casos.map((c) => [`1b-${c.id}`, `Queja: ${c.texto}`])),
    ...Object.fromEntries(reactivosCalculo.map((r) => [r.id, `Cálculo: ${r.titulo}`])), ...Object.fromEntries(redisenio.zonas.map((z) => [`3a-${z.id}`, `Aula: ${z.nombre.toLowerCase()}`])),
    '3b-orden': 'De la cantera a la obra', ...Object.fromEntries(ciclo.elementos.map((e) => [`3b-ciclo-${e.id}`, `Ciclo de las rocas: ${e.titulo}`])),
    ...Object.fromEntries(eventos.map((e) => [e.id, `Decisión: ${e.titulo}`])),
  },
  cierre: {
    frase: 'Las calificaciones de la matriz son supuestas: cambian con el producto.',
    tablas: [
      { titulo: 'Rocas por grupo', encabezados: ['Grupo', 'Rocas', 'Usos'], filas: [['Ígnea volcánica', 'Basalto, tezontle, toba', 'Agregado, rellenos, fachadas'], ['Ígnea intrusiva', 'Granito', 'Cubiertas y pisos de alto tránsito'], ['Sedimentaria', 'Caliza, arenisca', 'Cemento, cal, revestimientos'], ['Metamórfica', 'Mármol, pizarra', 'Pisos, acabados, cubiertas']] },
      { titulo: 'Sabine: antes y después', encabezados: ['T = 0.161·V ÷ Σ(α·S)', 'Absorción', 'T'], filas: [['Losa aparente', '4.92 m²', '4.71 s'], ['Plafón acústico', '37.08 m²', '0.63 s']], nota: 'Aula vacía, sin ventanas ni muebles. Coeficientes α supuestos.' },
      { titulo: 'Matriz ponderada del piso', encabezados: ['', ...Object.keys(M.pisos)], filas: [['Puntaje', ...Object.values(C.matriz).map((v) => v.toFixed(2))]] },
      { titulo: 'Cómo se lee cada cálculo', encabezados: ['Cálculo', 'Resultado', 'Lectura correcta'], filas: [['Mármol de 2 cm', '54 kg/m²', 'Pesa más que la cantera de 2 cm (40 kg/m²)'], ['30 m² de cantera', '1,200 kg', 'Obliga a revisar muro y anclajes'], ['Absorción de la toba', '15 %', 'Alta: requiere sellador y drenaje']] },
    ],
    reflexion: '¿Qué cambiaría en un gimnasio o en una biblioteca?',
  },
};
export const PRUEBAS = { rocas, quejas, reactivosCalculo, redisenio, cantera, ciclo, eventos };
