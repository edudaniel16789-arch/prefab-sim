// Nivel 1: ¿Prefabricar o colar en sitio?
// Contenido del nivel. Los plazos, precios y el STC mínimo son supuestos didácticos.
import { clasificar } from '../js/core/mecanicas/clasificar.js';
import { filtro } from '../js/core/mecanicas/filtro.js';
import { numerico } from '../js/core/mecanicas/numerico.js';
import { ordenar } from '../js/core/mecanicas/ordenar.js';
import { postes } from '../js/core/mecanicas/postes.js';
import { decision } from '../js/core/mecanicas/decision.js';
import { montajeMuro } from '../js/core/escenas.js';

// ───────── Datos base (sección 5.4 del diseño; no cambiar sin avisar al docente) ─────────
export const DATOS = {
  largo: 10, alto: 3, espesor: 0.10, pesoVolumetrico: 2400, plazoMaximo: 5, stcMinimo: 40, separacionPostes: 0.61,
  pieza: { ancho: 1.25, alto: 3, espesor: 0.10 },
  soluciones: {
    A: { nombre: 'A. Concreto de 10 cm colado en sitio', peso: 240, stc: 'Alto (sin cifra)', plazo: 8, precio: 1350, maniobra: 'Cimbra y concreto', cambios: 'Difíciles', matriz: 3.1 },
    B: { nombre: 'B. Panel de yeso 12.7 mm a dos caras, poste 6.35 cm y colchoneta', peso: 17.9, stc: '44', plazo: 3, precio: 750, maniobra: 'Manual', cambios: 'Fáciles', matriz: 4.4 },
    C: { nombre: 'C. Panel precolado de concreto de 10 cm', peso: 240, stc: '49', plazo: 10, precio: 1600, maniobra: 'Equipo de izaje', cambios: 'Difíciles', matriz: 2.4 },
  },
  pesosMatriz: [['Acústica', 0.30], ['Tiempo', 0.30], ['Costo', 0.20], ['Peso y maniobra', 0.20]],
};

export function calcular(d = DATOS) {
  const area = d.largo * d.alto;
  const pesoM2 = d.pesoVolumetrico * d.espesor;
  const pesoConcreto = pesoM2 * area;
  const pesoPanel = d.soluciones.B.peso * area;
  const volumenPieza = d.pieza.ancho * d.pieza.alto * d.pieza.espesor;
  return {
    area, pesoM2, pesoConcreto, pesoPanel, relacion: pesoConcreto / pesoPanel,
    cargaConcreto: pesoConcreto / d.largo, cargaPanel: pesoPanel / d.largo,
    volumenPieza, pesoPieza: volumenPieza * d.pesoVolumetrico, piezas: d.largo / d.pieza.ancho,
    postes: Math.ceil(d.largo / d.separacionPostes) + 1,
    costos: Object.fromEntries(Object.entries(d.soluciones).map(([k, s]) => [k, s.precio * area])),
  };
}
const C = calcular();
const { A, B, C: P } = DATOS.soluciones;

// ───────── Fase 1 ─────────
const propiedades = {
  prefijo: '1a', puntosPorTarjeta: 12.5,
  zonas: [
    { id: 'optica', nombre: 'Óptica', definicion: 'Respuesta a la luz' },
    { id: 'acustica', nombre: 'Acústica', definicion: 'Paso o absorción del sonido' },
    { id: 'electrica', nombre: 'Eléctrica', definicion: 'Paso de la corriente' },
    { id: 'termica', nombre: 'Térmica', definicion: 'Transmisión del calor' },
    { id: 'magnetica', nombre: 'Magnética', definicion: 'Respuesta a un imán' },
    { id: 'fisicoquimica', nombre: 'Fisicoquímica', definicion: 'Interacción con agua y ambiente' },
  ],
  tarjetas: [
    { id: 'cancel', zona: 'optica', texto: 'El cancel deja pasar luz pero no se ve nítido', porque: 'Es translúcido: transmite luz, pero la dispersa.' },
    { id: 'iman', zona: 'magnetica', texto: 'La varilla se detecta con un imán', porque: 'El acero al carbono es ferromagnético; así trabajan los detectores de varilla.' },
    { id: 'tabique', zona: 'fisicoquimica', texto: 'El tabique rojo absorbe agua', porque: 'La absorción depende de sus poros; por eso se humedece antes de pegarlo.' },
    { id: 'vecino', zona: 'acustica', texto: 'Se oye la cocina del vecino en la recámara', porque: 'El muro transmite el sonido: su aislamiento acústico es insuficiente.' },
    { id: 'aluminio', zona: 'termica', texto: 'El aluminio se siente más frío que la madera', porque: 'Están a la misma temperatura, pero el aluminio conduce más rápido el calor de la mano.' },
    { id: 'conduce', zona: 'electrica', texto: 'La varilla limpia conduce, la madera seca no', porque: 'El acero es conductor y la madera seca es aislante.' },
    { id: 'oxido', zona: 'fisicoquimica', texto: 'La varilla se oxida al quedar a la intemperie', porque: 'El acero reacciona con el oxígeno y la humedad del ambiente.' },
    { id: 'eco', zona: 'acustica', texto: 'La sala vacía tiene eco y con plafón acústico disminuye', porque: 'El plafón absorbe parte del sonido que antes se reflejaba.' },
  ],
  cierre: 'Cada propiedad responde a una necesidad distinta. En este contrato manda la acústica, junto con el plazo y la maniobra.',
};

const filtroSoluciones = {
  prefijo: '1b', puntosTabla: 60, puntosEleccion: 40, correcta: 'B',
  concepto: 'Primero se filtra por requisitos obligatorios y después se califica.',
  requisitos: [
    { id: 'plazo', texto: 'Plazo ≤ 5 días' }, { id: 'stc', texto: 'STC ≥ 40' }, { id: 'grua', texto: 'Sin grúa' },
  ],
  soluciones: [
    { id: 'A', nombre: A.nombre, celdas: {
      plazo: { valor: '8 días', cumple: false, porque: '8 días es mayor que 5 días.' },
      stc: { valor: 'STC alto (sin cifra)', cumple: true, porque: 'Su masa de 240 kg/m² le da un aislamiento alto.' },
      grua: { valor: 'Cimbra y concreto', cumple: true, porque: 'No necesita grúa, aunque hay que subir cimbra y concreto por la escalera.' },
    }, alElegir: { titulo: 'El concreto colado en sitio no llega al plazo', texto: 'Tarda 8 días y el cliente dio 5. El cliente rechaza la propuesta y continúas con la solución B, con un día perdido en rehacerla (supuesto didáctico).', efecto: { tiempo: 1, calidad: -5 } } },
    { id: 'B', nombre: B.nombre, celdas: {
      plazo: { valor: '3 días', cumple: true, porque: '3 días es menor que 5 días.' },
      stc: { valor: 'STC 44', cumple: true, porque: '44 es mayor que 40.' },
      grua: { valor: 'Manual', cumple: true, porque: 'Las piezas se suben a mano por la escalera.' },
    }, alElegir: { titulo: 'La solución B cumple los tres requisitos', texto: 'Plazo de 3 días, STC 44 y maniobra manual. Es la única que pasa el filtro.' } },
    { id: 'C', nombre: P.nombre, celdas: {
      plazo: { valor: '10 días', cumple: false, porque: '10 días es mayor que 5 días.' },
      stc: { valor: 'STC 49', cumple: true, porque: '49 es mayor que 40.' },
      grua: { valor: '900 kg por pieza, equipo de izaje', cumple: false, porque: 'Cada pieza pesa 900 kg y solo hay escalera, sin grúa.' },
    }, alElegir: { titulo: 'El panel precolado no se puede subir ni llega al plazo', texto: 'Tiene el mejor STC con cifra (49), pero tarda 10 días y cada pieza pesa 900 kg. Un buen puntaje no compensa un requisito incumplido. Continúas con la solución B, con un día perdido en rehacer la propuesta (supuesto didáctico).', efecto: { tiempo: 1, calidad: -5 } } },
  ],
};

// ───────── Fase 2 ─────────
const reactivosCalculo = [
  {
    id: '2-1', titulo: 'Área del muro', esperado: C.area, unidad: 'm²', unidades: ['m', 'm²', 'm³', 'kg'],
    enunciado: '¿Cuál es el área del muro?', datos: ['Largo: 10 m', 'Alto: 3 m'],
    diagnosticos: [{ valor: 13, texto: 'Sumaste los lados. El área se obtiene multiplicando largo por alto.' },
      { valor: 26, texto: 'Ese es el perímetro. El área es largo por alto.' }],
    solucion: ['Área = largo × alto', '10 m × 3 m = 30 m²'],
    pista: 'Multiplica largo por alto. Metro por metro da metro cuadrado.',
  },
  {
    id: '2-2', titulo: 'Peso por m² del concreto', esperado: C.pesoM2, unidad: 'kg/m²', unidades: ['kg', 'kg/m', 'kg/m²', 'kg/m³'],
    enunciado: '¿Cuánto pesa cada metro cuadrado de muro de concreto de 10 cm?',
    datos: ['Peso volumétrico del concreto armado: 2,400 kg/m³', 'Espesor: 10 cm'],
    diagnosticos: [{ valor: 24000, texto: 'Usaste el espesor en centímetros. Conviértelo: 10 cm = 0.10 m.' },
      { valor: 2400, texto: 'Ese es el peso de un metro cúbico. Falta multiplicar por el espesor.' },
      { valor: 24, texto: 'Revisa la conversión: 10 cm son 0.10 m, no 0.01 m.' }],
    solucion: ['Peso por m² = peso volumétrico × espesor', '2,400 kg/m³ × 0.10 m = 240 kg/m²'],
    pista: 'Pasa el espesor a metros y multiplica: kg/m³ × m = kg/m².',
  },
  {
    id: '2-3', titulo: 'Peso total del muro de concreto', esperado: C.pesoConcreto, unidad: 'kg', unidades: ['kg', 'kg/m', 'kg/m²', 'm²'],
    enunciado: '¿Cuánto pesa todo el muro de concreto?', datos: ['Peso por m²: 240 kg/m²', 'Área: 30 m²'],
    diagnosticos: [{ valor: 720, texto: 'Ese es el peso por metro de largo. Multiplica por el área completa, 30 m².' },
      { valor: 72000, texto: 'Usaste 2,400 en lugar de 240 kg/m².' }],
    solucion: ['Peso total = peso por m² × área', '240 kg/m² × 30 m² = 7,200 kg', 'Carga lineal sobre la losa: 7,200 kg ÷ 10 m = 720 kg/m'],
    pista: 'Multiplica el peso de cada m² por el número de m².',
  },
  {
    id: '2-4', titulo: 'Peso total del muro de panel de yeso', esperado: C.pesoPanel, unidad: 'kg', unidades: ['kg', 'kg/m', 'kg/m²', 'm²'],
    enunciado: '¿Cuánto pesa todo el muro de panel de yeso?', datos: ['Peso por m²: 17.9 kg/m²', 'Área: 30 m²'],
    diagnosticos: [{ valor: 53.7, texto: 'Ese es el peso por metro de largo. Multiplica por el área completa, 30 m².' },
      { valor: 1074, texto: 'Las dos caras ya están incluidas en los 17.9 kg/m². No dupliques.' }],
    solucion: ['Peso total = peso por m² × área', '17.9 kg/m² × 30 m² = 537 kg', 'Carga lineal sobre la losa: 537 kg ÷ 10 m = 53.7 kg/m'],
    pista: 'Es la misma operación del muro de concreto, con 17.9 kg/m².',
  },
  {
    id: '2-5', titulo: 'Relación de pesos', esperado: C.relacion, unidad: 'veces', unidades: ['kg', 'kg/m²', 'veces', '%'],
    enunciado: '¿Cuántas veces más pesado es el muro de concreto que el de panel de yeso?',
    datos: ['Muro de concreto: 7,200 kg', 'Muro de panel de yeso: 537 kg'],
    diagnosticos: [{ valor: 6663, texto: 'Restaste los pesos. «Cuántas veces» se obtiene dividiendo.' },
      { valor: 0.0746, texto: 'Dividiste al revés: va el peso mayor entre el menor.' }],
    solucion: ['Relación = peso del concreto ÷ peso del panel de yeso', '7,200 kg ÷ 537 kg = 13.4 veces'],
    pista: 'Divide el peso mayor entre el menor. Las unidades se cancelan.',
    extra: ['Una pieza precolada de 1.25 × 3 × 0.10 m tiene 0.375 m³ y pesa 0.375 × 2,400 = 900 kg. El muro necesita 8 piezas.',
      'Con acceso solo por escalera y sin grúa, 900 kg no se pueden subir ni colocar a mano con seguridad. Por eso la solución C queda fuera.'],
  },
];

// ───────── Fase 3 ─────────
const secuencia = {
  id: '3a', max: 125, animar: montajeMuro,
  pasos: [
    { texto: 'Trazo en piso y losa', porque: 'Define la posición y la verticalidad de todo el muro.' },
    { texto: 'Fijar canales en piso y techo', porque: 'Son las guías que reciben a los postes.' },
    { texto: 'Colocar postes', porque: 'Entran en los canales y forman la estructura que sostiene los paneles.' },
    { texto: 'Instalaciones eléctricas dentro de la cavidad', porque: 'Se colocan con la cavidad abierta, antes de cerrar el muro.' },
    { texto: 'Primera cara de panel', porque: 'Cierra un lado y da respaldo a la colchoneta.' },
    { texto: 'Colocar aislante (colchoneta)', porque: 'Se apoya en la primera cara y llena la cavidad antes de cerrarla.' },
    { texto: 'Segunda cara con juntas desfasadas', porque: 'Al no coincidir las juntas de ambas caras, el muro es más rígido y deja pasar menos ruido.' },
    { texto: 'Encintar, compuesto en capas, lijar y pintar', porque: 'El acabado va al final, con las dos caras ya fijas.' },
  ],
};

const colocacionPostes = {
  idPostes: '3b-postes', idRefuerzo: '3b-refuerzo', maxPostes: 95, maxRefuerzo: 30,
  largo: DATOS.largo * 100, alto: DATOS.alto * 100, separacion: DATOS.separacionPostes * 100,
  explicacion: ['Postes = ⌈10 m ÷ 0.61 m⌉ + 1 = 17 + 1 = 18.',
    'Con 16 claros de 61 cm se llega a 9.76 m, así que el último claro mide solo 24 cm. Es correcto: 61 cm es la separación máxima.'],
  refuerzo: {
    aviso: 'Falta un refuerzo oculto donde se colgará una televisión. Colócalo entre los postes, en la zona marcada, antes de cerrar el muro.',
    zona: { x: 427, y: 125, ancho: 122, alto: 50 },
    porque: 'El refuerzo fijado a los postes recibe la carga de la televisión. El panel de yeso solo no debe sostenerla.',
  },
};

// ───────── Fase 4 (montos y días: supuestos didácticos) ─────────
const eventos = [
  {
    id: '4-1', titulo: 'El cliente quiere ganar un día',
    situacion: 'El montaje está programado en 3 días y el contrato permite 5. A media obra, el cliente pide terminar un día antes. ¿Qué haces?',
    pista: 'Compara el programa actual con el plazo firmado antes de gastar.',
    opciones: [
      { nivel: 'mejor', texto: 'Negociar el plazo con evidencia: mostrar el programa y los tiempos de secado', efecto: {}, escena: 'ok', consecuencia: 'El cliente acepta el programa', porque: 'Con 3 días programados ya cumples el límite de 5. Mostrar el avance evita gastar y no apresura el secado del compuesto.' },
      { nivel: 'media', texto: 'Autorizar horas extra a la misma cuadrilla', efecto: { presupuesto: 1500, tiempo: -1, calidad: -3 }, escena: 'costo', consecuencia: 'Sobrecosto de $1,500', porque: 'Se gana el día, pero pagas por algo que el contrato no exige y la cuadrilla trabaja cansada.' },
      { nivel: 'mala', texto: 'Meter dos cuadrillas al mismo tiempo', efecto: { presupuesto: 2500, tiempo: -1, calidad: -15 }, escena: 'grieta', consecuencia: 'Grieta en juntas', porque: 'Dos cuadrillas en 10 m se estorban y encintan sin respetar el secado. Aparecen grietas y cuesta más.' },
    ],
  },
  {
    id: '4-2', titulo: '¿Hasta dónde llega el muro?',
    situacion: 'La cuadrilla propone terminar el muro en el plafón falso para avanzar más rápido. El cliente exige STC mínimo de 40. ¿Qué indicas?',
    pista: 'Piensa por dónde pasaría el sonido si queda un hueco sobre el plafón.',
    opciones: [
      { nivel: 'mejor', texto: 'Llevar el muro hasta la losa y sellar todo el perímetro', efecto: { presupuesto: 450 }, escena: 'ok', consecuencia: 'El muro aísla como se diseñó', porque: 'Al llegar a la losa y sellar, el sonido no encuentra un camino alrededor del muro. Los $450 de material y sellador protegen el STC.' },
      { nivel: 'media', texto: 'Dejarlo en el plafón y sellar solo la unión', efecto: { presupuesto: 200, calidad: -10 }, escena: 'ruido', consecuencia: 'Parte del ruido sigue pasando', porque: 'El sello ayuda en la unión, pero el sonido aún cruza por encima del plafón. Esto se llama transmisión por flanqueo.' },
      { nivel: 'mala', texto: 'Aceptar que termine en el plafón falso', efecto: { presupuesto: -600, calidad: -25 }, escena: 'ruido', consecuencia: 'Se oye todo de una oficina a otra', porque: 'El sonido pasa por el espacio sobre el plafón (flanqueo). El muro puede ser bueno y aun así el conjunto no cumple.' },
    ],
  },
  {
    id: '4-3', titulo: 'Oferta del proveedor',
    situacion: 'Te avisan que un tramo del muro quedará junto a un área de lavado. El proveedor ofrece panel regular más barato para todo el muro. ¿Qué decides?',
    pista: 'Revisa a qué ambiente estará expuesto ese tramo.',
    opciones: [
      { nivel: 'mejor', texto: 'Pedir panel resistente a la humedad para ese tramo', efecto: { presupuesto: 600 }, escena: 'ok', consecuencia: 'El tramo resiste el ambiente húmedo', porque: 'Cambias solo lo necesario: el sistema sigue siendo ligero y rápido, y el tramo expuesto queda protegido.' },
      { nivel: 'media', texto: 'Cambiar todo el muro a otro sistema', efecto: { presupuesto: 3000, tiempo: 2 }, escena: 'retraso', consecuencia: 'Sobrecosto de $3,000 y retraso de 2 días', porque: 'Resuelve la humedad, pero rehace todo el muro por un solo tramo y consume la holgura del plazo.' },
      { nivel: 'mala', texto: 'Aceptar el panel regular más barato', efecto: { presupuesto: -500, tiempo: 1, calidad: -20 }, escena: 'humedad', consecuencia: 'Panel húmedo y retraso de 1 día', porque: 'El panel de yeso regular pierde resistencia y se deforma con la humedad. El ahorro se pierde en reparaciones.' },
    ],
  },
  {
    id: '4-4', titulo: '¿Y si quitamos la colchoneta?',
    situacion: 'Un compañero dice: «La colchoneta no se ve; si la omitimos, ahorramos y nadie se entera». ¿Qué respondes?',
    pista: 'Recuerda con qué componentes se obtuvo el STC de 44.',
    opciones: [
      { nivel: 'mejor', texto: 'Mantener la colchoneta como está en el diseño', efecto: {}, escena: 'ok', consecuencia: 'Se conserva el STC del diseño', porque: 'El STC de 44 corresponde al sistema completo, con colchoneta. Mantenerla es lo que permite cumplir el mínimo de 40.' },
      { nivel: 'media', texto: 'Usar una colchoneta más delgada', efecto: { presupuesto: -300, calidad: -12 }, escena: 'ruido', consecuencia: 'El aislamiento queda en duda', porque: 'Aísla menos que el sistema especificado. Ya no puedes respaldar el STC de 44 sin otra ficha técnica.' },
      { nivel: 'mala', texto: 'Omitir la colchoneta', efecto: { presupuesto: -900, calidad: -25 }, escena: 'ruido', consecuencia: 'El cliente escucha las juntas de al lado', porque: 'La colchoneta aporta el aislamiento acústico que sostiene el STC. Omitirla en secreto es incumplir el contrato.' },
    ],
  },
];

// ───────── Definición del nivel ─────────
export default {
  id: 1,
  version: '1.0.0',
  objetivoMin: 15,
  costoBase: C.costos.B,
  plazoMaximo: DATOS.plazoMaximo,
  indicadores: { presupuesto: C.costos.B, tiempo: B.plazo, calidad: 100 },
  contrato: {
    cliente: 'Empresa que divide su oficina',
    descripcion: 'Se necesita un muro de 10 m de largo × 3 m de alto en el piso 3 de un edificio en uso. Solo se llega por la escalera y no hay grúa.',
    requisitos: ['Entrega en 5 días o menos', 'STC mínimo de 40', 'Zona seca, sin golpes fuertes', 'Acceso solo por escalera, sin grúa'],
    aviso: 'Los plazos, los precios y el STC mínimo son supuestos didácticos de este contrato. No son datos de mercado ni normas.',
    glosario: 'STC: clase de transmisión del sonido. Mientras mayor es el número, más aísla el muro.',
  },
  pasos: [
    { fase: 'seleccion', puntos: 100, titulo: '¿Qué propiedad del material explica cada caso?', pistas: ['Pregúntate qué interviene: luz, sonido, corriente, calor, un imán, o agua y ambiente.'], montar: clasificar(propiedades) },
    { fase: 'seleccion', puntos: 100, titulo: 'Filtra las soluciones', intro: 'Marca si cada solución cumple los requisitos obligatorios del cliente. Plazos y STC mínimo son supuestos didácticos.', pistas: ['Compara cada valor con el límite. Basta un incumplimiento para descartar la solución.'], montar: filtro(filtroSoluciones) },
    ...reactivosCalculo.map((r) => ({ fase: 'calculo', puntos: 50, titulo: r.titulo, pistas: [r.pista], montar: numerico({ ...r, max: 50 }) })),
    { fase: 'ejecucion', puntos: 125, titulo: 'Ordena el montaje del muro', intro: 'Acomoda los 8 pasos del muro de panel de yeso, del primero al último.', pistas: ['Las instalaciones y la colchoneta necesitan la cavidad abierta: una va antes de la primera cara y la otra después.'], montar: ordenar(secuencia) },
    { fase: 'ejecucion', puntos: 125, titulo: 'Coloca los postes', intro: 'Vista frontal del muro, 10 m × 3 m a escala. Reparte los postes de extremo a extremo.', pistas: ['Empieza en 0 m y avanza 61 cm cada vez. No olvides el poste final en 10 m.'], montar: postes(colocacionPostes) },
    ...eventos.map((e) => ({ fase: 'decisiones', puntos: 50, titulo: e.titulo, intro: 'Los montos y días de cada consecuencia son supuestos didácticos.', pistas: [e.pista], montar: decision({ ...e, max: 50 }) })),
  ],
  /** Nombre legible de cada reactivo (resultados y panel docente). */
  reactivos: {
    ...Object.fromEntries(propiedades.tarjetas.map((t) => [`1a-${t.id}`, `Propiedad: ${t.texto}`])),
    '1b-tabla': 'Filtro de requisitos obligatorios', '1b-solucion': 'Elección de la solución final',
    ...Object.fromEntries(reactivosCalculo.map((r) => [r.id, `Cálculo: ${r.titulo}`])),
    '3a': 'Secuencia de montaje', '3b-postes': 'Separación de postes a 61 cm', '3b-refuerzo': 'Refuerzo para la televisión',
    ...Object.fromEntries(eventos.map((e) => [e.id, `Decisión: ${e.titulo}`])),
  },
  cierre: {
    frase: 'No existe el mejor material, solo el mejor para un requisito.',
    tablas: [
      {
        titulo: 'Comparación técnica', encabezados: ['', 'A. Colado en sitio', 'B. Panel de yeso', 'C. Precolado'],
        filas: [
          ['Peso', ...[A, B, P].map((x) => `${x.peso} kg/m²`)],
          ['STC', ...[A, B, P].map((x) => x.stc)],
          ['Plazo supuesto', ...[A, B, P].map((x) => `${x.plazo} días`)],
          ['Precio supuesto', ...[A, B, P].map((x) => `$${x.precio.toLocaleString('es-MX')}/m²`)],
          ['Costo de 30 m²', ...['A', 'B', 'C'].map((k) => `$${C.costos[k].toLocaleString('es-MX')}`)],
          ['Maniobra', ...[A, B, P].map((x) => x.maniobra)],
          ['Cambios futuros', ...[A, B, P].map((x) => x.cambios)],
        ],
      },
      {
        titulo: 'Matriz ponderada didáctica', encabezados: ['', 'A. Colado en sitio', 'B. Panel de yeso', 'C. Precolado'],
        filas: [['Puntaje ponderado', ...[A, B, P].map((x) => String(x.matriz))]],
        nota: `Pesos: ${DATOS.pesosMatriz.map(([n, p]) => `${n.toLowerCase()} ${p.toFixed(2)}`).join(', ')}. La matriz ordena opciones; no rescata a las que incumplen un requisito obligatorio.`,
      },
    ],
    reflexion: '¿Qué cambiaría si fuera una regadera industrial o un muro expuesto a golpes de montacargas?',
  },
};
