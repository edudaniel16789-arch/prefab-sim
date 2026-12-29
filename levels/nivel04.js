// Nivel 4: Madera y acero en la mira (cierre del Mundo 1).
// Presupuesto base: $140,000 (didáctico, no es precio de mercado). La capacidad de la grúa y el peso de los aparejos son supuestos.
import { emparejar } from '../js/core/mecanicas/emparejar.js';
import { numerico } from '../js/core/mecanicas/numerico.js';
import { izaje } from '../js/core/mecanicas/izaje.js';
import { veta } from '../js/core/mecanicas/veta.js';
import { justificar } from '../js/core/mecanicas/justificar.js';
import { decision } from '../js/core/mecanicas/decision.js';
import { cargaIzaje } from '../js/core/evaluacion.js';
import { dibujo } from '../js/core/ui.js';

// ───────── Datos (no cambiar sin avisar al docente) ─────────
export const DATOS = {
  presupuestoBase: 140000,
  densidad: { acero: 7850, aluminio: 2700 },
  perfil: { area: 0.0040, largo: 6 }, perfiles: 8,
  grua: { capacidad: 1500, aparejos: 60, limitePlaneacion: 0.75 },
  madera: { humeda: 1.18, seca: 1.00 },
  E: { acero: 200, aluminio: 70 },
  barra: { area: 0.0100, largo: 6 }, varilla4: 0.000127,
};
export function calcular(d = DATOS) {
  const masa = d.perfil.area * d.perfil.largo * d.densidad.acero;
  const g = { masa, aparejos: d.grua.aparejos };
  const barra = (m) => d.barra.area * d.barra.largo * d.densidad[m];
  return {
    masa, ocho: cargaIzaje(8, g), siete: cargaIzaje(7, g), cuatro: cargaIzaje(4, g),
    usoSiete: (100 * cargaIzaje(7, g)) / d.grua.capacidad, usoCuatro: (100 * cargaIzaje(4, g)) / d.grua.capacidad,
    humedad: ((d.madera.humeda - d.madera.seca) / d.madera.seca) * 100,
    flecha: d.E.acero / d.E.aluminio,
    ochoAluminio: 8 * d.perfil.area * d.perfil.largo * d.densidad.aluminio + d.grua.aparejos,
    barraAcero: barra('acero'), barraAluminio: barra('aluminio'), ahorro: 100 * (1 - barra('aluminio') / barra('acero')),
    varilla: d.varilla4 * d.densidad.acero,
  };
}
const C = calcular();

// ───────── Fase 1 ─────────
const maderas = {
  prefijo: '1a', ayuda: 'Arrastra cada especie a su descripción, o toca la especie y después la descripción.',
  etiquetas: [{ id: 'pino', nombre: 'Pino' }, { id: 'encino', nombre: 'Encino / roble' }, { id: 'caoba', nombre: 'Caoba' }, { id: 'cedro', nombre: 'Cedro' }, { id: 'caobilla', nombre: 'Caobilla' }],
  elementos: [
    { id: 'pino', titulo: 'Blanda y económica', texto: 'Fácil de trabajar. Para cimbra, estructura ligera y paneles.', puntos: 20, acepta: ['pino'], porque: 'es pino. Se corta y clava con facilidad. Densidad de referencia: 663 kg/m³.' },
    { id: 'encino', titulo: 'Dura y pesada', texto: 'Para pisos y piezas expuestas a desgaste.', puntos: 20, acepta: ['encino'], porque: 'es encino o roble. Su dureza resiste el uso. Densidad de referencia del roble: 753 kg/m³.' },
    { id: 'caoba', titulo: 'Estable y fácil de trabajar', texto: 'Para carpintería fina.', puntos: 20, acepta: ['caoba'], porque: 'es caoba. Se deforma poco al cambiar la humedad. Densidad orientativa: 500 a 650 kg/m³.' },
    { id: 'cedro', titulo: 'Con aroma y resistente a insectos', texto: 'Para puertas y clósets.', puntos: 20, acepta: ['cedro'], porque: 'es cedro. Su resistencia natural lo hace útil en clósets. Densidad de referencia: 505 kg/m³.' },
    { id: 'caobilla', titulo: 'Un nombre comercial para varias especies', texto: 'Hay que pedir la especie y su ficha.', puntos: 20, acepta: ['caobilla'], porque: 'es caobilla. El nombre no garantiza una especie: sin ficha no sabes qué compras.' },
  ],
  cierre: 'El comercio de caoba y cedro está regulado: exige procedencia legal. Las densidades son de referencia y cambian con la humedad y la pieza.',
};
const metales = {
  prefijo: '1b', ayuda: 'Arrastra cada metal a su descripción, o toca el metal y después la descripción.',
  etiquetas: [{ id: 'acero', nombre: 'Acero' }, { id: 'fundido', nombre: 'Hierro fundido' }, { id: 'cobre', nombre: 'Cobre' }, { id: 'bronce', nombre: 'Bronce' }, { id: 'aluminio', nombre: 'Aluminio' }],
  elementos: [
    { id: 'acero', titulo: '7,850 kg/m³', texto: 'Resistente y dúctil, pero se oxida. Para varilla, perfiles y presfuerzo.', puntos: 20, acepta: ['acero'], porque: 'es acero: hierro con carbono controlado, menos de alrededor de 2 %.' },
    { id: 'fundido', titulo: '≈ 7,200 kg/m³', texto: 'Duro pero frágil. Para tapas y rejillas.', puntos: 20, acepta: ['fundido'], porque: 'es hierro fundido. Tiene más carbono que el acero: es duro, pero se rompe sin deformarse.' },
    { id: 'cobre', titulo: '≈ 8,960 kg/m³', texto: 'Gran conductor. Para cableado y tubería.', puntos: 20, acepta: ['cobre'], porque: 'es cobre. Conduce muy bien la electricidad y el calor.' },
    { id: 'bronce', titulo: '≈ 8,800 kg/m³', texto: 'Aleación con estaño que resiste la corrosión. Para herrajes y válvulas.', puntos: 20, acepta: ['bronce'], porque: 'es bronce: cobre más estaño.' },
    { id: 'aluminio', titulo: '2,700 kg/m³', texto: 'Ligero, con una capa de óxido que lo protege. Para canceles y fachadas.', puntos: 20, acepta: ['aluminio'], porque: 'es aluminio. Pesa cerca de un tercio que el acero, pero es menos rígido.' },
  ],
  cierre: 'El acero es hierro con carbono controlado (menos de ~2 %). Ese pequeño cambio de composición separa a un metal dúctil de uno frágil.',
};

// ───────── Fase 2 ─────────
const GRUA = { t: 'Capacidad de la grúa a ese radio: 1,500 kg', supuesto: true };
const APAREJOS = { t: 'Peso de los aparejos: 60 kg', supuesto: true };
const reactivosCalculo = [
  { id: '2-1', titulo: 'Masa de un perfil', esperado: C.masa, unidad: 'kg', unidades: ['kg', 'kg/m', 'kg/m³', 'm³'],
    enunciado: '¿Cuánto pesa cada perfil de acero?', datos: ['Área de la sección: 40 cm² = 0.0040 m²', 'Largo: 6 m', 'Densidad del acero: 7,850 kg/m³'],
    diagnosticos: [{ valor: 31.4, texto: 'Ese es el peso por metro. Multiplica por los 6 m.' }, { valor: 18840, texto: 'Revisa la conversión: 40 cm² = 0.0040 m².' }, { valor: 1507.2, texto: 'Ese es el peso de los 8 perfiles. Se pide uno.' }, { valor: 1884, texto: 'Revisa el punto decimal del área: 0.0040 m².' }],
    solucion: ['Masa = área × largo × densidad', '0.0040 m² × 6 m × 7,850 kg/m³ = 188.4 kg'], pista: 'Área por largo da volumen. Volumen por densidad da masa.' },
  { id: '2-2', titulo: 'Izar los 8 perfiles juntos', esperado: C.ocho, unidad: 'kg', unidades: ['kg', 'kg/m', '%', 't'],
    enunciado: '¿Qué carga en kg tendría el gancho con los 8 perfiles y los aparejos?', datos: ['8 perfiles de 188.4 kg', APAREJOS, GRUA],
    diagnosticos: [{ valor: 1507.2, texto: 'Faltan los 60 kg de los aparejos: también cuelgan del gancho.' }, { valor: 1987.2, texto: 'Los aparejos se suman una sola vez, no por cada perfil.' }, { valor: 1447.2, texto: 'Los aparejos se suman, no se restan.' }],
    solucion: ['8 × 188.4 + 60 = 1,567.2 kg', '1,567 kg es más que 1,500 kg: excede la capacidad. No se puede izar.'], pista: 'Suma el peso de todos los perfiles y una vez el de los aparejos.' },
  { id: '2-3', titulo: 'Izar 7 perfiles', esperado: C.usoSiete, unidad: '%', unidades: ['%', 'kg', 'kg/m', 'veces'],
    enunciado: '¿Qué porcentaje de la capacidad usan 7 perfiles con aparejos?', datos: ['7 perfiles de 188.4 kg', APAREJOS, GRUA],
    diagnosticos: [{ valor: 1378.8, texto: 'Esa es la carga en kg. Divídela entre 1,500 y multiplica por 100.' }, { valor: 87.92, texto: 'Faltan los 60 kg de los aparejos.' }, { valor: 0.919, texto: 'Falta multiplicar por 100 para tener porcentaje.' }, { valor: 108.8, texto: 'Dividiste al revés: la carga va entre la capacidad.' }],
    solucion: ['7 × 188.4 + 60 = 1,378.8 kg ≈ 1,379 kg', '1,378.8 ÷ 1,500 × 100 = 91.9 % ≈ 92 %', 'Cabe en la tabla, pero casi sin margen.'], pista: 'Calcula la carga total y compárala con 1,500 kg.' },
  { id: '2-4', titulo: 'Humedad de la madera', esperado: C.humedad, unidad: '%', unidades: ['%', 'kg', 'kg/m³', 'L'],
    enunciado: '¿Qué contenido de humedad tiene la muestra?', datos: ['Masa húmeda: 1.18 kg', 'Masa seca al horno: 1.00 kg'], formula: 'H = (húmeda − seca) ÷ seca × 100',
    diagnosticos: [{ valor: 15.25, texto: 'Dividiste entre la masa húmeda. La referencia es la masa seca.' }, { valor: 0.18, texto: 'Falta multiplicar por 100 para tener porcentaje.' }, { valor: 118, texto: 'Falta restar la masa seca.' }],
    solucion: ['(1.18 − 1.00) ÷ 1.00 × 100 = 18 %', 'Al secarse en obra, la madera se contrae y puede torcerse.'], pista: 'Resta para saber cuánta agua tenía y divide entre la masa seca.' },
  { id: '2-5', titulo: 'Flecha: aluminio contra acero', esperado: C.flecha, unidad: 'veces', unidades: ['veces', 'GPa', '%', 'mm'],
    enunciado: 'Con la misma forma y la misma carga, ¿cuántas veces más se flexiona el aluminio?', datos: ['E del acero: 200 GPa', 'E del aluminio: 70 GPa', 'La flecha es inversamente proporcional a E'],
    diagnosticos: [{ valor: 0.35, texto: 'Dividiste al revés: el aluminio es menos rígido, así que se flexiona más.' }, { valor: 130, texto: 'Restaste. «Cuántas veces» se obtiene dividiendo.' }],
    solucion: ['δ aluminio ÷ δ acero = E acero ÷ E aluminio', '200 ÷ 70 = 2.86 veces'],
    extra: ['Los 8 perfiles en aluminio pesarían 518 + 60 = 578 kg, pero habría que rediseñarlos por rigidez.', 'Barra maciza de 6 m y 100 cm²: 471 kg en acero y 162 kg en aluminio. Son 309 kg menos (65.6 %).', 'Varilla del No. 4 (1.27 cm²): 0.997 kg por metro.'], pista: 'Menos E significa más flecha. Divide el E mayor entre el menor.' },
];

// ───────── Fase 3 ─────────
const planIzaje = {
  id: '3a', max: 125, piezas: DATOS.perfiles, masa: C.masa, aparejos: DATOS.grua.aparejos, capacidad: DATOS.grua.capacidad, limite: DATOS.grua.limitePlaneacion,
  datos: ['8 perfiles de 188.4 kg por subir', APAREJOS, GRUA],
  explica: {
    sobrecarga: 'La carga pasó de los 1,500 kg de la tabla. En obra, esto puede volcar la grúa: la maniobra no se hace.',
    critico: 'Una maniobra pasó de 75 % de la capacidad. Muchas obras exigen planear el izaje como crítico arriba de 75–85 %.',
    completo: 'Subiste todo en dos maniobras y con margen para viento, frenado y errores de peso.',
    fraccionado: 'Ninguna maniobra fue riesgosa, pero con dos izajes de cuatro perfiles bastaba. Cada maniobra extra ocupa la grúa y expone a la cuadrilla.',
  },
  cierre: ['Plan recomendado: dos izajes de cuatro perfiles. 4 × 188.4 + 60 = 814 kg cada uno, 54 % de la capacidad.'],
};
const fibras = {
  prefijo: '3b-veta', porque: 'La madera es anisótropa: funciona como un manojo de popotes. A lo largo resiste; atravesada se separa con poca carga.',
  cierre: 'La fibra debe correr a lo largo del claro, de apoyo a apoyo.',
  tablas: [{ id: 'peldano', nombre: 'Peldaño', claro: 'horizontal', girada: true, puntos: 15 }, { id: 'vigueta', nombre: 'Vigueta', claro: 'vertical', girada: false, puntos: 15 }, { id: 'descanso', nombre: 'Tabla de descanso', claro: 'horizontal', girada: true, puntos: 15 }],
};
const caliente = (id, n, x, y) => `<g data-item="${id}" class="punto-caliente"><circle class="halo" cx="${x}" cy="${y}" r="27"/><circle cx="${x}" cy="${y}" r="18"/><text x="${x}" y="${y + 6}">${n}</text></g>`;
const pergola = () => dibujo('0 0 720 330', `<path d="M0 0h720v190H0z" fill="#a9dcff"/><circle cx="620" cy="56" r="30" fill="url(#g-oro)"/><path d="M0 176q45-14 90 0t90 0 90 0 90 0 90 0 90 0 90 0 90 0v60H0z" fill="url(#g-azul)"/><path d="M0 220q180-20 360 0t360-6v116H0z" fill="#ecd3a0"/>
  <g stroke="#16294d" stroke-width="3" stroke-linejoin="round"><path d="M96 254h84v22H96zM540 254h84v22h-84z" fill="url(#g-concreto)"/><path d="M124 92h26v164h-26zM570 92h26v164h-26z" fill="url(#g-acero)"/><path d="M70 66h580v28H70z" fill="url(#g-acero)"/><path d="M104 44h18v24h-18zM184 44h18v24h-18zM264 44h18v24h-18zM344 44h18v24h-18zM424 44h18v24h-18zM504 44h18v24h-18zM584 44h18v24h-18z" fill="url(#g-madera)"/></g>
  <ellipse cx="360" cy="278" rx="86" ry="15" fill="#5cb3f5" stroke="#164a92" stroke-width="2.500"/><g fill="#5c6878" stroke="#16294d"><circle cx="352" cy="80" r="5"/><circle cx="370" cy="80" r="5"/></g>
  ${caliente('union', 1, 137, 78)}${caliente('tornillo', 2, 361, 80)}${caliente('apoyo', 3, 583, 240)}${caliente('charco', 4, 360, 268)}`, { clase: 'lamina', etiqueta: 'Pérgola frente al mar con cuatro zonas de riesgo: uniones, tornillería, apoyos y zona donde se encharca el agua' });
const corrosion = {
  prefijo: '3b-corrosion', fijo: true, ancho: true, lamina: pergola,
  ayuda: 'Coloca una protección en cada zona, en el dibujo o en su tarjeta. Sobran tres que no aplican.',
  etiquetas: [{ id: 'galvanizado', nombre: 'Galvanizado' }, { id: 'pintura', nombre: 'Pintura anticorrosiva' }, { id: 'aislar', nombre: 'Aislar metales distintos' }, { id: 'drenar', nombre: 'Evitar trampas de agua' },
    { id: 'colchoneta', nombre: 'Colchoneta acústica' }, { id: 'acido', nombre: 'Lavar con ácido' }, { id: 'yeso', nombre: 'Forrar con panel de yeso' }],
  elementos: [
    { id: 'union', titulo: '1. Unión de una placa de aluminio con una de cobre', texto: 'Se tocan y el ambiente es húmedo.', puntos: 20, acepta: ['aislar'], porque: 'aluminio y cobre forman un par galvánico; con humedad, el aluminio se corroe. Un separador aislante corta el contacto.' },
    { id: 'tornillo', titulo: '2. Tornillería de acero', texto: 'Piezas de acero expuestas a la brisa.', puntos: 20, acepta: ['galvanizado', 'pintura'], porque: 'el acero necesita una barrera. El galvanizado es lo usual en tornillería; la pintura también protege.' },
    { id: 'apoyo', titulo: '3. Apoyos de las columnas de acero', texto: 'La base recibe salpicaduras y sal.', puntos: 20, acepta: ['pintura', 'galvanizado'], porque: 'la pintura anticorrosiva separa al acero del agua y del oxígeno; también se puede combinar con galvanizado.' },
    { id: 'charco', titulo: '4. Zona donde se encharca el agua', texto: 'El agua se queda después de la lluvia.', puntos: 20, acepta: ['drenar'], porque: 'sin agua estancada no hay electrolito. Se resuelve con pendientes y drenes.' },
  ],
  cierre: 'Corrosión = metal + oxígeno + agua + electrolito. La sal de la costa la acelera. Cada protección quita uno de esos ingredientes.',
};

// ───────── Fase 4 (montos y días: supuestos didácticos) ─────────
const pergolaMar = {
  id: '4-1', titulo: 'La pérgola de 6 m frente al mar', pista: 'Ninguna opción es perfecta. Marca lo que esa opción resuelve y lo que te obliga a cuidar.',
  situacion: 'Hay tres opciones válidas para la pérgola, cada una con sus compromisos. No hay una única respuesta correcta: elige una y justifícala.',
  puntosOpcion: 20, puntosCriterio: 10, maxCriterios: 3,
  criterios: [{ id: 'corrosion', texto: 'Corrosión' }, { id: 'flecha', texto: 'Flecha' }, { id: 'peso', texto: 'Peso' }, { id: 'mantenimiento', texto: 'Mantenimiento' }],
  opciones: [
    { id: 'acero', texto: 'Acero galvanizado con sistema de pintura', relevantes: ['corrosion', 'flecha', 'mantenimiento'], efecto: { presupuesto: 2500, tiempo: 1 }, escena: 'metal', consecuencia: 'Pérgola rígida y protegida', porque: 'Es rígido, así que controla la flecha en 6 m. A cambio, la corrosión obliga a proteger y dar mantenimiento. El peso no es su ventaja.' },
    { id: 'aluminio', texto: 'Aluminio anodizado', relevantes: ['corrosion', 'flecha', 'peso'], efecto: { presupuesto: 3500 }, escena: 'metal', consecuencia: 'Pérgola ligera y estable ante la brisa', porque: 'Pesa poco y su capa de óxido lo protege. Hay que revisar la flecha y las uniones. Pide poco mantenimiento, por eso no es el criterio que decide.' },
    { id: 'madera', texto: 'Madera tratada', relevantes: ['mantenimiento', 'flecha', 'peso'], efecto: { presupuesto: 1500, tiempo: 1 }, escena: 'documento', consecuencia: 'Pérgola cálida con plan de mantenimiento', porque: 'Es ligera y agradable, pero necesita mantenimiento periódico y hay que revisar su flecha en 6 m. La madera no se corroe; sus herrajes sí.' },
  ],
};
const eventos = [
  { id: '4-2', titulo: '«El aluminio pesa un tercio, cámbialo pieza por pieza»', pista: 'Recuerda cuántas veces más se flexiona.',
    situacion: 'El cliente quiere sustituir cada viga de acero por una de aluminio con la misma forma. ¿Qué respondes?',
    opciones: [
      { nivel: 'mejor', texto: 'No sustituir directamente: rediseñar por rigidez', efecto: { presupuesto: 1200, tiempo: 1 }, escena: 'documento', consecuencia: 'El cambio se estudia antes de comprar', porque: 'Con la misma forma se flexiona unas 2.9 veces más. Además hay que revisar pandeo, costo y uniones. Ligero no significa equivalente.' },
      { nivel: 'media', texto: 'Sustituir con una sección mayor, sin revisar las uniones', efecto: { presupuesto: 6000, calidad: -12 }, escena: 'costo', consecuencia: 'Mejora la rigidez, pero quedan dudas', porque: 'La sección mayor reduce la flecha, pero las uniones trabajan distinto y pueden fallar.' },
      { nivel: 'mala', texto: 'Sustituir con la misma sección', efecto: { presupuesto: 9000, tiempo: 2, calidad: -25 }, escena: 'riesgo', consecuencia: 'Las vigas se cuelgan a la vista', porque: 'Pesan menos, pero su flecha es 2.86 veces la del acero.' }] },
  { id: '4-3', titulo: 'Compra de madera sin documentos', pista: 'Revisa qué maderas tienen comercio regulado.',
    situacion: 'El proveedor ofrece «caobilla» y «cedro» a buen precio, sin documentos. ¿Qué haces?',
    opciones: [
      { nivel: 'mejor', texto: 'Pedir especie, ficha técnica y procedencia legal', efecto: { presupuesto: 600 }, escena: 'documento', consecuencia: 'Compra respaldada', porque: 'Así sabes qué especie es, cómo se comporta y que su origen es legal.' },
      { nivel: 'media', texto: 'Aceptar solo el cedro', efecto: { presupuesto: -1000, calidad: -12 }, escena: 'riesgo', consecuencia: 'Conoces el nombre, no el origen', porque: 'El cedro es una especie conocida, pero su comercio está regulado y sigue sin documentos.' },
      { nivel: 'mala', texto: 'Aceptar todo, por el precio', efecto: { presupuesto: -2500, tiempo: 2, calidad: -25 }, escena: 'retraso', consecuencia: 'Retienen el material y se detiene la obra', porque: 'No sabes qué especie es la «caobilla» y el cedro no acredita procedencia legal.' }] },
  { id: '4-4', titulo: '«El inoxidable nunca se corroe»', pista: 'La sal ataca de forma puntual. No todos los inoxidables la resisten igual.',
    situacion: 'Hay que elegir los tornillos de la pérgola en la playa. ¿Qué especificas?',
    opciones: [
      { nivel: 'mejor', texto: 'Inoxidable tipo 316, con revisión periódica de picaduras', efecto: { presupuesto: 900 }, escena: 'metal', consecuencia: 'Tornillería adecuada para la costa', porque: 'El tipo 316 resiste mejor los cloruros de la sal, pero aun así puede picarse: por eso se revisa.' },
      { nivel: 'media', texto: 'Cualquier inoxidable', efecto: { presupuesto: 500, calidad: -10 }, escena: 'oxido', consecuencia: 'Aparecen picaduras', porque: 'Otros tipos resisten menos la sal. «Inoxidable» no significa que nunca se corroa.' },
      { nivel: 'mala', texto: 'Acero común sin protección', efecto: { presupuesto: 3000, tiempo: 1, calidad: -25 }, escena: 'oxido', consecuencia: 'Los tornillos se oxidan en pocos meses', porque: 'Tiene metal, oxígeno, agua y sal: todo lo que la corrosión necesita.' }] },
];

export default {
  id: 4,
  version: 'n04-1.0.0',
  objetivoMin: 15,
  costoBase: DATOS.presupuestoBase,
  plazoMaximo: 12,
  indicadores: { presupuesto: DATOS.presupuestoBase, tiempo: 9, calidad: 100 },
  contrato: {
    cliente: 'Desarrollo frente al mar',
    descripcion: 'La obra tiene dos frentes: una pérgola de 6 m frente al mar y el izaje de 8 perfiles de acero con grúa.',
    requisitos: ['Ningún izaje arriba de la capacidad de la grúa', 'Proteger la pérgola de la brisa salina', 'Madera con procedencia legal', 'Terminar en 12 días o menos'],
    aviso: 'El presupuesto, los plazos, la capacidad de la grúa y el peso de los aparejos son supuestos didácticos. En obra manda la tabla de cargas del equipo real.',
    glosario: 'Aparejos: eslingas, grilletes y ganchos que sujetan la carga. Flecha: cuánto baja una viga al cargarla. E: módulo de elasticidad, mide la rigidez del material.',
  },
  pasos: [
    { fase: 'seleccion', puntos: 100, titulo: 'Cinco maderas', intro: 'Empareja cada especie con su rasgo y su uso.', pistas: ['Una de ellas no es una especie, sino un nombre comercial.'], montar: emparejar(maderas) },
    { fase: 'seleccion', puntos: 100, titulo: 'Cinco metales', intro: 'Empareja cada metal con su densidad, su rasgo y su uso.', pistas: ['El más ligero tiene 2,700 kg/m³. El bronce lleva estaño.'], montar: emparejar(metales) },
    ...reactivosCalculo.map((r) => ({ fase: 'calculo', puntos: 50, titulo: r.titulo, pistas: [r.pista], montar: numerico({ ...r, max: 50 }) })),
    { fase: 'ejecucion', puntos: 125, titulo: 'El plan de izaje', intro: 'Decide cuántos perfiles subes en cada maniobra hasta terminar los 8.', pistas: ['Busca maniobras iguales que no pasen de 75 % de la capacidad.'], montar: izaje(planIzaje) },
    { fase: 'ejecucion', puntos: 45, titulo: 'La dirección de la veta', pistas: ['Imagina popotes: resisten si van de un apoyo al otro.'], montar: veta(fibras) },
    { fase: 'ejecucion', puntos: 80, titulo: 'Corrosión en la pérgola', pistas: ['Pregunta qué hay en cada zona: dos metales, acero expuesto o agua estancada.'], montar: emparejar(corrosion) },
    { fase: 'decisiones', puntos: 50, titulo: pergolaMar.titulo, intro: '20 puntos por elegir y 10 por cada criterio que sostenga tu elección.', pistas: [pergolaMar.pista], montar: justificar(pergolaMar) },
    ...eventos.map((e) => ({ fase: 'decisiones', puntos: 50, titulo: e.titulo, intro: 'Los montos y días de cada consecuencia son supuestos didácticos.', pistas: [e.pista], montar: decision({ ...e, max: 50 }) })),
  ],
  reactivos: {
    ...Object.fromEntries(maderas.etiquetas.map((e) => [`1a-${e.id}`, `Madera: ${e.nombre}`])), ...Object.fromEntries(metales.etiquetas.map((e) => [`1b-${e.id}`, `Metal: ${e.nombre}`])),
    ...Object.fromEntries(reactivosCalculo.map((r) => [r.id, `Cálculo: ${r.titulo}`])), '3a': 'Plan de izaje', ...Object.fromEntries(fibras.tablas.map((t) => [`3b-veta-${t.id}`, `Veta: ${t.nombre.toLowerCase()}`])),
    ...Object.fromEntries(corrosion.elementos.map((e) => [`3b-corrosion-${e.id}`, `Corrosión: ${e.titulo.slice(3)}`])),
    '4-1-opcion': 'Pérgola: elección', '4-1-criterios': 'Pérgola: criterios que la sostienen', ...Object.fromEntries(eventos.map((e) => [e.id, `Decisión: ${e.titulo}`])),
  },
  cierre: {
    frase: 'Ligero no significa equivalente.',
    tablas: [
      { titulo: 'Densidades de metales', encabezados: ['Metal', 'kg/m³', 'Usos'], filas: [['Acero', '7,850', 'Varilla, perfiles, presfuerzo'], ['Hierro fundido', '≈ 7,200', 'Tapas y rejillas'], ['Cobre', '≈ 8,960', 'Cableado y tubería'], ['Bronce', '≈ 8,800', 'Herrajes y válvulas'], ['Aluminio', '2,700', 'Canceles y fachadas']] },
      { titulo: 'Densidades de maderas', encabezados: ['Madera', 'kg/m³', 'Usos'], filas: [['Pino', '663', 'Cimbra, estructura ligera, paneles'], ['Roble', '753', 'Pisos y piezas con desgaste'], ['Cedro', '505', 'Puertas y clósets'], ['Caoba', '500 a 650 (orientativo)', 'Carpintería fina']], nota: 'Valores de referencia, solo informativos.' },
      { titulo: 'La regla del izaje', encabezados: ['Plan', 'Carga por maniobra', 'Uso de la grúa'], filas: [['8 perfiles', '1,567 kg', 'Sobrecarga'], ['7 perfiles', '1,379 kg', '92 %, sin margen'], ['4 y 4 perfiles', '814 kg', '54 %, recomendado']], nota: 'Carga = piezas + aparejos. Capacidad supuesta: 1,500 kg.' },
      { titulo: 'Protecciones contra la corrosión', encabezados: ['Protección', 'Qué evita'], filas: [['Galvanizado', 'Que el acero quede expuesto'], ['Pintura anticorrosiva', 'El contacto con agua y oxígeno'], ['Aislar metales distintos', 'El par galvánico'], ['Evitar trampas de agua', 'Que haya electrolito']] },
      { titulo: 'Cómo se lee cada cálculo', encabezados: ['Cálculo', 'Resultado', 'Lectura correcta'], filas: [['Humedad de la madera', '18 %', 'Respecto a la masa seca'], ['Flecha del aluminio', '2.86 veces', 'Misma forma y misma carga'], ['Barra de 6 m y 100 cm²', '471 kg contra 162 kg', '65.6 % menos peso, pero menos rígida']] },
    ],
    reflexion: 'Si el aluminio pesa un tercio, ¿por qué no hacer columnas de aluminio? Piensa en rigidez, pandeo, costo y uniones, y en los elementos ligeros donde sí se usa con diseño propio.',
  },
};
export const PRUEBAS = { maderas, metales, reactivosCalculo, planIzaje, fibras, corrosion, pergolaMar, eventos };
