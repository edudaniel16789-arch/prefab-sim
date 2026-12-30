// Nivel 6: La era del polímero.
// Presupuesto base: $85,000 (didáctico, no es precio de mercado).
import { armarNivel, seleccion, calculo, ejecucion, evento, op, punto } from './comunes.js';
import { dibujo } from '../js/core/ui.js';

// ───────── Datos (no cambiar sin avisar al docente) ─────────
export const DATOS = { presupuestoBase: 85000, alfa: { pvc: 7e-5, acero: 1.2e-5 }, espuma: { espesor: 0.05, lambda: 0.035 } };
export const dilatacion = (alfa, largoM, dT) => alfa * largoM * 1000 * dT;
export function calcular(d = DATOS) {
  const pvc = dilatacion(d.alfa.pvc, 6, 30);
  const acero = dilatacion(d.alfa.acero, 6, 30);
  return { pvc, acero, cociente: pvc / acero, R: d.espuma.espesor / d.espuma.lambda, corto: dilatacion(d.alfa.pvc, 4, 25), tendido: dilatacion(d.alfa.pvc, 12, 30) };
}
const C = calcular();
const A_PVC = 'α del PVC ≈ 7 × 10⁻⁵ por °C (orientativo)';
const A_ACERO = 'α del acero ≈ 1.2 × 10⁻⁵ por °C (orientativo)';

const abrazadera = (id, n, x, tipo) => `<g data-item="${id}"><path d="M${x - 20} 60h40v72h-40z" fill="${tipo === 'fija' ? 'url(#g-acero)' : tipo === 'libre' ? 'url(#g-verde)' : '#e4e9f0'}" stroke="#16294d" stroke-width="3"/>${tipo === 'fija' ? `<path d="M${x - 9} 68l18 14M${x + 9} 68l-18 14" stroke="#fff" stroke-width="4"/>` : tipo === 'libre' ? `<path d="M${x - 12} 75h24M${x - 6} 69l-6 6 6 6M${x + 6} 69l6 6-6 6" fill="none" stroke="#fff" stroke-width="3"/>` : ''}</g><text x="${x}" y="160" class="texto-croquis">${n}</text>`;
const tendido = (e) => dibujo('0 0 720 200', `<path d="M0 0h720v200H0z" fill="#e4f2fd"/><path d="M0 40h720v18H0z" fill="url(#g-concreto)"/><g fill="url(#g-plata)" stroke="#16294d" stroke-width="3"><path d="M40 88h298v26H40zM382 88h298v26H382z"/></g>
  <path d="M330 80h60v42h-60z" fill="${e.junta ? 'url(#g-azul)' : '#fff'}" stroke="#16294d" stroke-width="3"/><text x="360" y="107" class="texto-croquis${e.junta ? ' claro' : ''}">${e.junta ?? '?'}</text><text x="360" y="184" class="texto-croquis">Junta en el centro · dos tubos de 6 m</text>
  ${abrazadera('a1', 1, 66, e.a1)}${abrazadera('a2', 2, 210, e.a2)}${abrazadera('a3', 3, 510, e.a3)}${abrazadera('a4', 4, 654, e.a4)}`, { etiqueta: 'Tendido de PVC de 12 m con cuatro abrazaderas y una junta de dilatación al centro' });
const soporte = (id, n, fija, max) => ({ id, nombre: `Abrazadera ${n}, ${fija ? 'en el extremo' : 'a la mitad del tubo'}`, max, opciones: [
  op('fija', 'Fija: aprieta el tubo', fija ? max : 0, fija ? 'El extremo es el punto fijo: el tubo crece hacia la junta.' : 'Impide que el tubo se deslice y lo pandea.'),
  op('libre', 'Deslizante: lo guía sin apretar', fija ? 0 : max, fija ? 'Sin punto fijo, el tubo se mueve a cualquier lado y la junta no controla nada.' : 'Sostiene el peso y deja que el tubo se mueva.')] });
const termometro = () => dibujo('0 0 720 240', `<path d="M0 0h720v240H0z" fill="#fff4df"/><path d="M70 96h590a18 18 0 0 1 0 36H70z" fill="#fff" stroke="#16294d" stroke-width="4"/><circle cx="62" cy="114" r="40" fill="url(#g-naranja)" stroke="#16294d" stroke-width="4"/><path d="M70 104h560v20H70z" fill="#e2503f"/>
  <g stroke="#16294d" stroke-width="3"><path d="M160 90v48M260 90v48M350 90v48M440 90v48M620 90v48"/></g><g class="texto-croquis"><text x="160" y="172">≈ 60 °C</text><text x="260" y="172">≈ 70–80</text><text x="350" y="172">≈ 80</text><text x="440" y="172">≈ 80–90</text><text x="620" y="172">≈ 250 °C</text><text x="530" y="118" fill="#fff">· · ·</text></g>
  ${punto('t60', 1, 160, 62)}${punto('t75', 2, 260, 62)}${punto('t80', 3, 350, 62)}${punto('t85', 4, 440, 62)}${punto('t250', 5, 620, 62)}`, { clase: 'lamina', etiqueta: 'Termómetro con cinco temperaturas de servicio: 60, 70 a 80, 80, 80 a 90 y 250 grados' });
const FICHA = 'Manda la ficha del fabricante: son temperaturas orientativas de servicio continuo.';

export default armarNivel({
  id: 6, version: 'n06-1.0.0', objetivoMin: 15, costoBase: DATOS.presupuestoBase, plazoMaximo: 12, diasIniciales: 6,
  contrato: {
    cliente: 'Residencial Las Jacarandas', descripcion: 'La obra gris está lista. Faltan tuberías, domos y sellos, casi todos de polímeros.',
    requisitos: ['Elegir el polímero por su temperatura y su exposición al sol.', 'Dejar espacio para la dilatación.', 'Comprobar cada material con su ficha.'],
    glosario: 'Termoplástico: se ablanda con calor y se puede volver a moldear. Termofijo: una vez curado, ya no se funde.',
  },
  pasos: [
    seleccion('clasificar', '¿Se vuelve a fundir?', 'Piensa cuáles nacen de dos componentes que reaccionan y curan.', {
      prefijo: '1a', puntosPorTarjeta: 25, ayuda: 'Coloca cada polímero en su familia.', cierre: 'El termoplástico se puede soldar o moldear con calor. El termofijo solo se corta o se sustituye.',
      zonas: [{ id: 'plastico', nombre: 'Termoplástico', definicion: 'Se ablanda con calor' }, { id: 'fijo', nombre: 'Termofijo', definicion: 'Curado, ya no se funde' }],
      tarjetas: [{ id: 'pvc', texto: 'PVC', zona: 'plastico', porque: 'Se ablanda con calor.' }, { id: 'acrilico', texto: 'Acrílico', zona: 'plastico', porque: 'Se puede termoformar.' },
        { id: 'poliester', texto: 'Poliéster curado', zona: 'fijo', porque: 'Al curar forma una red que no se funde.' }, { id: 'espuma', texto: 'Espuma rígida de poliuretano', zona: 'fijo', porque: 'Reacciona y queda en su forma final.' }] }),
    seleccion('emparejar', 'Polímeros a la obra', 'Pregunta tres cosas: qué temperatura tendrá, si le da el sol y si debe moverse.', {
      prefijo: '1b', ayuda: 'Coloca la solución que corresponde a cada caso.', cierre: 'Primero la exposición, después el material.',
      etiquetas: [{ id: 'pvc', nombre: 'PVC sanitario' }, { id: 'cpvc', nombre: 'CPVC, PPR o cobre' }, { id: 'domo', nombre: 'Acrílico o policarbonato con filtro UV y holgura' }, { id: 'sello', nombre: 'Poliuretano o silicón, según ficha' }, { id: 'apoyo', nombre: 'Neopreno con lámina de PTFE' }, { id: 'asfalto', nombre: 'Mezcla asfáltica' }],
      elementos: [
        { id: 'drenaje', titulo: 'Drenaje enterrado', puntos: 17, acepta: ['pvc'], porque: 'enterrado no recibe sol y conduce agua a temperatura ambiente.' },
        { id: 'caliente', titulo: 'Línea de agua caliente', puntos: 17, acepta: ['cpvc'], porque: 'el PVC ordinario se ablanda. Elige uno declarado para agua caliente.' },
        { id: 'domo', titulo: 'Domo en la azotea', puntos: 17, acepta: ['domo'], porque: 'necesita protección UV y espacio para dilatarse.' },
        { id: 'junta', titulo: 'Junta entre paneles de fachada', puntos: 17, acepta: ['sello'], porque: 'el sello debe estirarse. El poliuretano necesita protección contra los rayos UV.' },
        { id: 'trabe', titulo: 'Apoyo deslizante de una trabe', puntos: 16, acepta: ['apoyo'], porque: 'el neopreno reparte la carga y el PTFE desliza. Se dimensiona por cálculo.' },
        { id: 'pavimento', titulo: 'Pavimento de acceso', puntos: 16, acepta: ['asfalto'], porque: 'el asfalto une los agregados. Cuida la temperatura de tendido.' },
      ] }),

    calculo('2-1', 'Un tubo de PVC al sol', 'Pasa el largo a milímetros antes de multiplicar.', { esperado: C.pvc, unidad: 'mm', unidades: ['mm', 'cm', 'm', '°C'], enunciado: '¿Cuánto se alarga?', datos: ['Largo: 6 m', 'Cambio de temperatura: 30 °C', A_PVC], formula: 'ΔL = α × L × ΔT',
      diagnosticos: [{ valor: 0.0126, texto: 'Ese valor está en metros. Conviértelo a mm.' }, { valor: 1.26, texto: 'Ese valor está en cm. Conviértelo a mm.' }, { valor: 0.42, texto: 'Falta multiplicar por los 30 °C.' }],
      solucion: ['0.00007 × 6,000 mm × 30 = 12.6 mm'], lectura: 'Más de un centímetro en un solo tubo: hay que darle espacio.' }),
    calculo('2-2', 'El mismo tramo en acero', 'Es la misma operación con otro coeficiente.', { esperado: C.acero, unidad: 'mm', unidades: ['mm', 'cm', 'm', '%'], enunciado: '¿Cuánto se alarga la barra de acero?', datos: ['Largo: 6 m', 'Cambio de temperatura: 30 °C', A_ACERO],
      diagnosticos: [{ valor: 12.6, texto: 'Usaste el coeficiente del PVC.' }, { valor: 0.00216, texto: 'Ese valor está en metros. Conviértelo a mm.' }, { valor: 0.072, texto: 'Falta multiplicar por los 30 °C.' }],
      solucion: ['0.000012 × 6,000 mm × 30 = 2.16 mm'], lectura: 'El acero también se mueve, pero mucho menos.' }),
    calculo('2-3', '¿Cuántas veces más?', 'Divide la dilatación mayor entre la menor.', { esperado: C.cociente, unidad: 'veces', unidades: ['veces', 'mm', '%', '°C'], enunciado: '¿Cuántas veces más se dilata el PVC que el acero?', datos: ['PVC: 12.6 mm', 'Acero: 2.16 mm'],
      diagnosticos: [{ valor: 10.44, texto: 'Restaste. «Cuántas veces» se obtiene dividiendo.' }, { valor: 0.171, texto: 'Dividiste al revés.' }], solucion: ['12.6 ÷ 2.16 = 5.8 veces'], lectura: 'Un detalle pensado para acero no sirve igual para PVC.' }),
    calculo('2-4', 'Resistencia térmica de la espuma', 'Convierte 5 cm a metros.', { esperado: C.R, unidad: 'm²·K/W', unidades: ['m²·K/W', 'W/m·K', 'W', 'cm'], enunciado: '¿Cuál es la resistencia térmica R?', datos: ['Espesor: 5 cm', 'Conductividad λ: 0.035 W/m·K'], formula: 'R = espesor ÷ λ',
      diagnosticos: [{ valor: 142.857, texto: 'Usaste centímetros. 5 cm = 0.05 m.' }, { valor: 0.7, texto: 'Dividiste al revés.' }, { valor: 0.00175, texto: 'Multiplicaste. R se obtiene dividiendo.' }], solucion: ['0.05 ÷ 0.035 = 1.43 m²·K/W'], lectura: 'A mayor R, menos calor pasa.' }),
    calculo('2-5', 'Un tramo más corto', 'Usa el mismo coeficiente del PVC, con otro largo y otra temperatura.', { esperado: C.corto, unidad: 'mm', unidades: ['mm', 'cm', 'm', '°C'], enunciado: '¿Cuánto se alarga este tramo de PVC?', datos: ['Largo: 4 m', 'Cambio de temperatura: 25 °C', A_PVC],
      diagnosticos: [{ valor: 0.007, texto: 'Ese valor está en metros. Conviértelo a mm.' }, { valor: 0.28, texto: 'Falta multiplicar por los 25 °C.' }, { valor: 1.2, texto: 'Usaste el coeficiente del acero.' }], solucion: ['0.00007 × 4,000 mm × 25 = 7.0 mm'], lectura: 'Aun los tramos cortos necesitan holgura.' }),

    ejecucion('formulario', 'Tendido de 12 metros', 'Dos tubos de 6 m con 30 °C se alargan 2 × 12.6 mm.', {
      prefijo: '3a', fijo: true, lamina: tendido, ayuda: 'Elige la junta y el tipo de cada abrazadera. También puedes tocar las abrazaderas del dibujo.',
      campos: [
        { id: 'junta', nombre: 'Junta de dilatación para ΔT = 30 °C', texto: 'Capacidad de movimiento de la junta (catálogo supuesto).', max: 50, opciones: [op('15', '15 mm', 0, 'El tendido se mueve 25.2 mm: no alcanza.'), op('30', '30 mm', 50, 'Cubre los 25.2 mm con margen.'), op('50', '50 mm', 25, 'También cubre 25.2 mm, pero es más grande de lo necesario.')] },
        soporte('a1', 1, true, 19), soporte('a2', 2, false, 19), soporte('a3', 3, false, 19), soporte('a4', 4, true, 18),
      ], cierre: '0.00007 × 12,000 mm × 30 = 25.2 mm. Con los extremos fijos y las guías libres, todo el movimiento llega a la junta.' }),
    ejecucion('emparejar', 'El termómetro de los polímeros', 'El PTFE es el que más aguanta. El PVC, el que menos.', {
      prefijo: '3b', fijo: true, lamina: termometro, ayuda: `Coloca cada polímero en su temperatura. ${FICHA}`, cierre: FICHA,
      etiquetas: [{ id: 'pvc', nombre: 'PVC' }, { id: 'acrilico', nombre: 'Acrílico' }, { id: 'poliester', nombre: 'Poliéster' }, { id: 'poliuretano', nombre: 'Poliuretano' }, { id: 'ptfe', nombre: 'PTFE' }],
      elementos: [
        { id: 't60', titulo: '1. Alrededor de 60 °C', puntos: 25, acepta: ['pvc'], porque: 'es el PVC: por eso no se usa en agua caliente.' }, { id: 't75', titulo: '2. Alrededor de 70 a 80 °C', puntos: 25, acepta: ['acrilico', 'poliester'], porque: 'es el acrílico. El poliéster, cerca de 80 °C, también se acepta aquí.' },
        { id: 't80', titulo: '3. Alrededor de 80 °C', puntos: 25, acepta: ['poliester', 'acrilico'], porque: 'es el poliéster. El acrílico llega a rondar ese valor.' }, { id: 't85', titulo: '4. Alrededor de 80 a 90 °C', puntos: 25, acepta: ['poliuretano'], porque: 'es el poliuretano.' },
        { id: 't250', titulo: '5. Alrededor de 250 °C', puntos: 25, acepta: ['ptfe'], porque: 'es el PTFE, que además casi no tiene fricción.' },
      ] }),

    evento('4-1', 'Agua caliente en tubo blanco', 'Compara la temperatura del agua con la del PVC.', 'La cuadrilla quiere usar el PVC ordinario que sobró en la línea de agua caliente. ¿Qué decides?',
      ['Uso CPVC, PPR o cobre, según su ficha', { presupuesto: 1800, calidad: 5 }, 'ok', 'La línea trabaja sin deformarse', 'Son materiales declarados para agua caliente.'],
      ['Uso PVC, pero bajo la temperatura del calentador', { calidad: -7, presupuesto: 400 }, 'riesgo', 'Funciona hasta que alguien sube el termostato', 'La seguridad de la línea depende de que nadie cambie un ajuste.'],
      ['Uso el PVC: aguanta de todo', { presupuesto: 5000, tiempo: 2, calidad: -16 }, 'humedad', 'El tubo se ablanda y gotea', 'El calor es el gran enemigo del PVC.']),
    evento('4-2', 'Un domo muy justo', '¿Qué le pasa a una lámina que se dilata y no tiene espacio?', 'El domo quedó atornillado a ras, sin holgura. ¿Qué haces?',
      ['Lo reinstalo con holgura y sello flexible', { presupuesto: 900, tiempo: 0.5, calidad: 4 }, 'ok', 'El domo se mueve sin romperse', 'La holgura absorbe la dilatación y el sello evita goteras.'],
      ['Aflojo un poco los tornillos', { calidad: -6 }, 'humedad', 'Se mueve, pero ahora gotea', 'Falta el sello flexible y ampliar las perforaciones.'],
      ['Lo dejo: así quedó firme', { presupuesto: 3800, calidad: -14 }, 'grieta', 'Se estrella alrededor de los tornillos', 'Sin holgura, la dilatación se vuelve esfuerzo.']),
    evento('4-3', 'Tubería en la azotea', 'El sol daña más que la lluvia.', 'Una bajada de PVC quedará a la intemperie. ¿Qué haces?',
      ['Pido PVC estabilizado contra UV o la protejo', { presupuesto: 700, calidad: 4 }, 'ok', 'Conserva su resistencia con los años', 'Los rayos UV vuelven quebradizo al PVC sin protección.'],
      ['La cambio cada vez que se vea amarilla', { presupuesto: 1500, calidad: -5 }, 'costo', 'Se paga la tubería varias veces', 'Es mejor evitar el daño que esperar a verlo.'],
      ['La dejo igual: el plástico no se oxida', { presupuesto: 3000, calidad: -12 }, 'grieta', 'Se quiebra con un golpe leve', 'No se oxida, pero la radiación UV lo degrada.']),
    evento('4-4', '«Todo plástico es PVC»', 'Un material sin marca es un material desconocido.', 'Llegó tubería sin marca ni código. El bodeguero dice que todo plástico es PVC. ¿Qué haces?',
      ['No la uso hasta comprobar marca, código y ficha', { tiempo: 0.5, calidad: 4 }, 'documento', 'Se identifica y se usa donde corresponde', 'Cada polímero tiene su temperatura, su pegamento y su uso.'],
      ['La uso solo en drenaje', { calidad: -6 }, 'riesgo', 'Tal vez sirva, pero nadie puede asegurarlo', 'El riesgo es menor, no cero: ni siquiera sabes qué cemento la une.'],
      ['La uso en todo: se ve igual', { presupuesto: 4500, tiempo: 1, calidad: -15 }, 'humedad', 'Las uniones no pegan y hay fugas', 'El color no identifica un polímero.']),
  ],
  cierre: {
    frase: 'El gran enemigo de un polímero suele ser el calor y el sol.',
    tablas: [{ titulo: 'Temperaturas orientativas', encabezados: ['Polímero', 'Servicio aproximado'], filas: [['PVC', '60 °C'], ['Acrílico', '70 a 80 °C'], ['Poliéster', '80 °C'], ['Poliuretano', '80 a 90 °C'], ['PTFE', '250 °C']], nota: FICHA }],
    reflexion: '¿Lo sintético siempre es malo para el ambiente? Compara uso, tiempo de exposición y qué pasa con el material al final de su vida.',
  },
});
export const PRUEBAS = [12.6, 2.16, 5.8, 1.43, 7.0];
