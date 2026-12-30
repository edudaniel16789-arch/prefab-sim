// Nivel 5 (jefe del Parcial 1): Control de calidad.
// Presupuesto base: $60,000 (didáctico, no es precio de mercado).
import { armarNivel, seleccion, calculo, ejecucion, evento, q, op, punto } from './comunes.js';
import { dibujo } from '../js/core/ui.js';

// ───────── Datos (no cambiar sin avisar al docente) ─────────
export const DATOS = {
  presupuestoBase: 60000,
  piezas: [[1500.0, 1504.5], [1498.0, 1504.0], [1502.0, 1508.8], [1495.0, 1512.9], [1501.0, 1506.3]],
  limiteIndividual: 0.5, vidrio: { ancho: 2.0, alto: 1.2, espesor: 0.009, densidad: 2500 }, loseta: [2.000, 2.130], prensa: { carga: 27000, lado: 30 },
};
export function calcular(d = DATOS) {
  const abs = ([seca, sat]) => ((sat - seca) / seca) * 100;
  const absorciones = d.piezas.map(abs);
  const redondas = absorciones.map((a) => Number(a.toFixed(2)));
  const kgcm2 = d.prensa.carga / d.prensa.lado ** 2;
  return {
    absorciones, pieza4: absorciones[3], promedio: redondas.reduce((a, b) => a + b, 0) / redondas.length,
    vidrio: d.vidrio.ancho * d.vidrio.alto * d.vidrio.espesor * d.vidrio.densidad, loseta: abs(d.loseta), kgcm2, mpa: kgcm2 * 0.0980665,
  };
}
const C = calcular();
const LIMITE = { t: 'Límite individual de este lote: 0.5 %', supuesto: true };

const losetas = () => dibujo('0 0 720 190', `<path d="M0 0h720v190H0z" fill="#e9f1fa"/><path d="M0 150h720v40H0z" fill="url(#g-madera)"/>
  ${[0, 1, 2, 3, 4].map((i) => `<g><path d="M${32 + i * 138} 36h104v104H${32 + i * 138}z" fill="url(#g-plata)" stroke="#16294d" stroke-width="3"/><path d="M${44 + i * 138} 60l30-16M${44 + i * 138} 86l70-38" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`).join('')}
  ${[0, 1, 2, 3, 4].map((i) => punto(`p${i + 1}`, i + 1, 84 + i * 138, 108)).join('')}`, { clase: 'lamina', etiqueta: 'Cinco losetas brillantes numeradas del 1 al 5' });

export default armarNivel({
  id: 5, version: 'n05-1.0.0', objetivoMin: 20, costoBase: DATOS.presupuestoBase, plazoMaximo: 8, diasIniciales: 4,
  jefe: { figura: 'auditor', nombre: 'El Auditor de Calidad', saludo: 'Dicen que este lote es porcelanato porque brilla. Yo no apruebo brillos: apruebo pruebas.' },
  contrato: {
    cliente: 'Plaza Mirador', descripcion: 'Llegó un lote de «porcelanato» muy brillante. El Auditor quiere saber si de verdad lo es antes de firmar.',
    requisitos: ['Demostrar con absorción si el lote es porcelanato.', 'Elegir el vidrio correcto para cada uso.', 'Entregar la ficha del proveedor completa.'],
    glosario: 'Absorción de agua: porcentaje de agua que toma una pieza seca al saturarse. Se calcula sobre la masa seca.',
  },
  pasos: [
    seleccion('preguntas', 'Repaso relámpago', '1 kgf/cm² equivale a 0.0981 MPa. Lo que un techo no refleja, lo absorbe.', { prefijo: '1a', cierre: 'Medir y leer la ficha evita decidir por apariencia.', casos: [
      q('mpa', 20, '¿A cuánto equivalen 300 kgf/cm²?', ['≈ 29.4 MPa', '≈ 3.06 MPa', '≈ 294 MPa', '≈ 30.6 MPa'], '300 × 0.0981 = 29.4 MPa.'),
      q('granito', 20, '¿Qué tipo de roca es el granito?', ['Ígnea intrusiva', 'Ígnea volcánica', 'Metamórfica', 'Sedimentaria'], 'Se enfrió lento bajo la superficie: por eso se ven sus cristales.'),
      q('galvanico', 20, 'Aluminio y cobre se tocan en un ambiente húmedo. ¿Qué pasa?', ['Se corroe el aluminio', 'Se corroe el cobre', 'Se protegen entre sí', 'No pasa nada si no hay sal'], 'Forman un par galvánico y el aluminio es el metal menos noble.'),
      q('brillo', 20, 'Una pieza muy brillante, ¿es más resistente?', ['No: el brillo no indica resistencia', 'Sí: el pulido la compacta', 'Sí, si además es oscura', 'Solo si es de piedra'], 'El brillo describe la superficie. La resistencia se mide.'),
      q('techo', 20, 'Un techo opaco tiene reflectancia de 0.80. ¿Cuánta radiación absorbe?', ['20 %', '80 %', '8 %', '100 %'], 'Lo que no refleja lo absorbe: 1 − 0.80 = 0.20.'),
    ] }),
    seleccion('emparejar', 'Cada vidrio en su lugar', 'Pregúntate qué pasa si alguien lo golpea y a dónde caen los pedazos.', {
      prefijo: '1b-vidrio', ayuda: 'Coloca un tipo de vidrio en cada uso.', cierre: 'El vidrio se elige por el riesgo de impacto y de caída, y después por el sol. Verifica el reglamento local.',
      etiquetas: [{ id: 'flotado', nombre: 'Flotado recocido' }, { id: 'templado', nombre: 'Templado' }, { id: 'laminado', nombre: 'Laminado' }, { id: 'solar', nombre: 'Control solar' }],
      elementos: [
        { id: 'ventana', titulo: 'Ventana fija sin riesgo de impacto', puntos: 10, acepta: ['flotado'], porque: 'el recocido basta donde nadie puede golpearlo ni caer.' },
        { id: 'cancel', titulo: 'Cancel de baño o puerta', puntos: 10, acepta: ['templado'], porque: 'el templado se rompe en fragmentos pequeños y menos cortantes.' },
        { id: 'barandal', titulo: 'Barandal en un segundo nivel', puntos: 10, acepta: ['laminado'], porque: 'al romperse, la película intermedia retiene los pedazos y la barrera sigue ahí.' },
        { id: 'fachada', titulo: 'Fachada con sol directo', puntos: 10, acepta: ['solar'], porque: 'reduce la entrada de calor radiante.' },
      ] }),
    seleccion('emparejar', '¿A qué grupo pertenece?', 'Los límites son 0.5, 3, 6 y 10 %. Busca entre cuáles cae cada pieza.', {
      prefijo: '1b-iso', ayuda: 'Clasifica cada pieza por su absorción, según ISO 13006.', cierre: 'BIa: hasta 0.5 % · BIb: más de 0.5 a 3 · BIIa: más de 3 a 6 · BIIb: más de 6 a 10 · BIII: más de 10.',
      etiquetas: ['BIa', 'BIb', 'BIIa', 'BIIb', 'BIII'].map((g) => ({ id: g, nombre: g })),
      elementos: [['0.3 %', 'BIa', 'es de muy baja absorción: el grupo del porcelanato.'], ['2.1 %', 'BIb', 'está entre 0.5 y 3 %.'], ['4.8 %', 'BIIa', 'está entre 3 y 6 %.'], ['8.0 %', 'BIIb', 'está entre 6 y 10 %.'], ['12 %', 'BIII', 'pasa de 10 %: es porosa, para muro interior.']]
        .map(([t, g, porque]) => ({ id: g, titulo: `Absorción de ${t}`, puntos: 12, acepta: [g], porque })) }),

    calculo('2-1', 'Absorción de la pieza 4', 'Resta para saber cuánta agua tomó y divide entre la masa seca.', {
      esperado: C.pieza4, unidad: '%', unidades: ['%', 'g', 'g/cm³', 'MPa'], enunciado: '¿Cuál es la absorción de la pieza 4?', datos: ['Masa seca: 1,495.0 g', 'Masa saturada: 1,512.9 g'], formula: 'Absorción = (saturada − seca) ÷ seca × 100',
      diagnosticos: [{ valor: 17.9, texto: 'Esos son los gramos de agua. Falta dividir entre la masa seca.' }, { valor: 0.012, texto: 'Falta multiplicar por 100.' }, { valor: 101.2, texto: 'Falta restar la masa seca.' }],
      solucion: ['(1,512.9 − 1,495.0) ÷ 1,495.0 × 100 = 1.20 %'], lectura: 'Pasa de 0.5 %: la pieza 4 no es porcelanato (BIa).' }),
    calculo('2-2', 'Promedio del lote', 'Suma las cinco absorciones y divide entre cinco.', {
      esperado: C.promedio, unidad: '%', unidades: ['%', 'g', 'piezas', 'kg/m²'], enunciado: '¿Cuál es la absorción promedio?', datos: ['Absorciones: 0.30, 0.40, 0.45, 1.20 y 0.35 %'],
      diagnosticos: [{ valor: 2.7, texto: 'Esa es la suma. Divídela entre 5.' }, { valor: 0.375, texto: 'Quitaste la pieza 4. Ningún resultado se elimina por incómodo.' }],
      solucion: ['(0.30 + 0.40 + 0.45 + 1.20 + 0.35) ÷ 5 = 0.54 %'], lectura: 'El promedio también pasa de 0.5 %. Además, hay que revisar cada pieza.' }),
    calculo('2-3', 'Peso de un vidrio', 'Convierte 9 mm a metros. Volumen por densidad da masa.', {
      esperado: C.vidrio, unidad: 'kg', unidades: ['kg', 'kg/m²', 'm³', 'kN'], enunciado: '¿Cuánto pesa la hoja de vidrio?', datos: ['Medidas: 2.0 × 1.2 m', 'Espesor: 9 mm', 'Densidad: 2,500 kg/m³'],
      diagnosticos: [{ valor: 22.5, texto: 'Ese es el peso por m². Multiplica por el área.' }, { valor: 54000, texto: 'Revisa la conversión: 9 mm = 0.009 m.' }, { valor: 6000, texto: 'Falta multiplicar por el espesor.' }],
      solucion: ['2.0 × 1.2 × 0.009 × 2,500 = 54 kg'], extra: ['Planea la maniobra con dos personas y ventosas. Verifica la NOM-036 y las condiciones reales de la maniobra.'], lectura: 'No es carga para una persona: se planea la maniobra.' }),
    calculo('2-4', 'Otra loseta en duda', 'Es la misma operación de la pieza 4, ahora en kilogramos.', {
      esperado: C.loseta, unidad: '%', unidades: ['%', 'kg', 'kg/m³', 'MPa'], enunciado: '¿Cuál es su absorción?', datos: ['Masa seca: 2.000 kg', 'Masa saturada: 2.130 kg'],
      diagnosticos: [{ valor: 0.13, texto: 'Esa es la masa de agua en kg. Divide entre la masa seca y multiplica por 100.' }, { valor: 0.065, texto: 'Falta multiplicar por 100.' }, { valor: 6.103, texto: 'Dividiste entre la masa saturada. La referencia es la masa seca.' }],
      solucion: ['(2.130 − 2.000) ÷ 2.000 × 100 = 6.5 %', 'Entre 6 y 10 %: grupo BIIb.'], lectura: 'Grupo BIIb. No es porcelanato.' }),
    calculo('2-5', 'Esfuerzo en la loseta', 'Primero kg/cm², después multiplica por 0.0981.', {
      esperado: C.mpa, unidad: 'MPa', unidades: ['MPa', 'kg/cm²', 'kN', 't'], enunciado: '¿Qué esfuerzo en MPa recibe la pieza?', datos: ['Carga: 27 t repartidas', 'Pieza de 30 × 30 cm', '1 kgf/cm² = 0.0981 MPa'],
      diagnosticos: [{ valor: 30, texto: 'Ese valor está en kg/cm². Falta convertir a MPa.' }, { valor: 0.03, texto: 'Usaste toneladas. Convierte 27 t a 27,000 kg.' }, { valor: 88.26, texto: 'Dividiste entre 30 en lugar de 30 × 30.' }],
      solucion: ['27,000 kg ÷ (30 × 30 cm) = 30 kg/cm²', '30 × 0.0981 = 2.94 MPa'], lectura: 'Es un esfuerzo de compresión. No dice nada de la absorción.' }),

    ejecucion('tabla', 'Ensayo de absorción', 'Misma fórmula en cada renglón: (saturada − seca) ÷ seca × 100.', {
      prefijo: '3a', encabezados: ['Pieza', 'Seca (g)', 'Saturada (g)', 'Absorción (%)'],
      filas: DATOS.piezas.map(([a, b], i) => ({ celdas: [String(i + 1), a.toLocaleString('es-MX', { minimumFractionDigits: 1 }), b.toLocaleString('es-MX', { minimumFractionDigits: 1 }), { id: `p${i + 1}` }] })),
      campos: DATOS.piezas.map(([a, b], i) => ({ id: `p${i + 1}`, nombre: `Pieza ${i + 1}`, esperado: C.absorciones[i], puntos: 15, solucion: `(${b.toFixed(1)} − ${a.toFixed(1)}) ÷ ${a.toFixed(1)} × 100 = ${C.absorciones[i].toFixed(2)} %` })),
      cierre: 'Usar solo 5 piezas es una simplificación didáctica. El método normativo fija cuántas piezas y cómo saturarlas.' }),
    ejecucion('senalar', 'Marca lo que no cumple', 'Compara cada absorción con 0.5 %.', {
      id: '3a-fuera', max: 25, lamina: losetas, ayuda: 'Toca las piezas que pasan del límite individual de 0.5 % (dato supuesto para este lote).', cierre: 'A simple vista las cinco son iguales. La medición encontró la diferencia.',
      elementos: ['0.30', '0.40', '0.45', '1.20', '0.35'].map((a, i) => ({ id: `p${i + 1}`, texto: `Pieza ${i + 1}: ${a} %`, correcto: i === 3, porque: i === 3 ? 'Pasa de 0.5 %.' : 'Está dentro del límite.' })) }),
    ejecucion('preguntas', 'Destino del lote', 'Un dato que incomoda no se borra: se investiga.', { prefijo: '3a', cierre: 'La pieza 4 se queda en el reporte.', casos: [
      q('destino', 25, 'Promedio de 0.54 % y una pieza en 1.20 %. ¿Qué haces con el lote?', ['Rechazarlo o enviarlo a laboratorio con el método normativo', 'Eliminar la pieza 4 y aprobar', 'Aprobarlo porque cuatro piezas cumplen', 'Aprobarlo si el brillo es parejo'], 'El promedio y una pieza están fuera. Borrar la pieza 4 sería falsear el ensayo.'),
    ] }),
    ejecucion('formulario', 'Tu primera ficha de proveedor', 'Elige siempre el dato que otra persona podría comprobar.', {
      prefijo: '3b', ayuda: 'Completa la ficha ficticia de un porcelanato de 60 × 60 cm. Al terminar el nivel se abre tu Fichero.',
      campos: [
        { id: 'empresa', nombre: 'Empresa y contacto', max: 21, opciones: [op('a', 'Proveedor de Práctica 05 · ventas05@proveedor.invalid', 21, 'Tiene nombre y un contacto.'), op('b', 'El señor de los pisos', 0, 'No se puede localizar.'), op('c', 'Proveedor de Práctica 05, sin contacto', 0, 'Falta a quién preguntarle.')] },
        { id: 'producto', nombre: 'Producto y medidas', max: 21, opciones: [op('a', 'Porcelanato de 60 × 60 cm y 9 mm; caja de 1.44 m²', 21, 'Se puede cuantificar.'), op('b', 'Porcelanato grande', 0, 'Sin medidas no se puede calcular.'), op('c', 'Piso brillante de 60 × 60 cm', 0, 'El brillo no dice qué material es.')] },
        { id: 'propiedades', nombre: 'Propiedades declaradas', max: 21, opciones: [op('a', 'Absorción de 0.3 %, grupo BIa', 21, 'Es la propiedad que define al porcelanato.'), op('b', 'Muy resistente y elegante', 0, 'Son adjetivos, no propiedades.'), op('c', 'Absorción de 3 %, tipo porcelanato', 0, 'Con 3 % no es BIa.')] },
        { id: 'precio', nombre: 'Precio y unidad', max: 21, opciones: [op('a', '$310 por m², IVA incluido, cotizado el 12 de enero (supuesto)', 21, 'Tiene unidad, fecha e IVA.'), op('b', '$310', 0, 'Falta la unidad: ¿por pieza, caja o m²?'), op('c', '$310 por m²', 0, 'Falta la fecha y aclarar el IVA.')] },
        { id: 'entrega', nombre: 'Entrega', max: 21, opciones: [op('a', '5 días hábiles, mínimo 20 m², flete incluido', 21, 'Permite programar la obra.'), op('b', 'Rápida', 0, 'No es un plazo.'), op('c', '5 días hábiles', 0, 'Faltan el mínimo de compra y el flete.')] },
        { id: 'fuente', nombre: 'Fuente', max: 20, opciones: [op('a', 'Ficha técnica FT-05, revisión 2', 20, 'Otra persona puede comprobarla.'), op('b', 'Foto del anaquel', 0, 'No respalda la absorción.'), op('c', 'Me lo contaron', 0, 'No es comprobable.')] },
      ],
      cierre: 'El fichero reúne proveedores comparables con datos comprobables. En la planeación de tu curso vale 10 puntos por periodo; este juego solo sirve para practicarlo.' }),

    evento('4-1', 'El lote en duda', 'Revisa el promedio y también cada pieza.', 'El promedio es 0.54 % y la pieza 4 dio 1.20 %. El proveedor pide la firma hoy. ¿Qué haces?',
      ['Rechazo el lote o lo envío a laboratorio', { presupuesto: 900, tiempo: 1, calidad: 4 }, 'documento', 'El laboratorio confirma la falla y cambian el lote', 'No cumple ni en promedio ni pieza por pieza.'],
      ['Lo acepto con un descuento', { presupuesto: -1500, calidad: -8 }, 'costo', 'Queda un piso que no es lo contratado', 'El descuento no baja la absorción. Solo sería válido si el cliente acepta otro material por escrito.'],
      ['Descarto la pieza 4 y apruebo', { calidad: -18, presupuesto: 4000 }, 'riesgo', 'El Auditor encuentra el dato borrado', 'Eliminar un resultado sin causa comprobada es falsear el reporte.']),
    evento('4-2', 'Vidrio para el barandal', 'Imagina que se rompe con alguien recargado.', 'Falta pedir el vidrio del barandal del segundo nivel. ¿Cuál pides?',
      ['Laminado, con el espesor que indique el cálculo', { presupuesto: 1200, calidad: 5 }, 'ok', 'La barrera sigue en su sitio aunque se rompa', 'La película intermedia retiene los fragmentos.'],
      ['Templado', { presupuesto: 600, calidad: -5 }, 'riesgo', 'Resiste más, pero al romperse deja el hueco abierto', 'El templado cae en pedazos pequeños y se pierde la barrera.'],
      ['Flotado recocido', { calidad: -18 }, 'grieta', 'Se rompe en piezas grandes y cortantes', 'No es un vidrio de seguridad.']),
    evento('4-3', 'Un hueco que no estaba', 'Piensa en qué momento del proceso se templa.', 'El vidrio templado llegó sin la perforación para la bisagra. ¿Qué haces?',
      ['Pido la pieza corregida al fabricante', { presupuesto: 800, tiempo: 1, calidad: 3 }, 'documento', 'Llega cortada y perforada antes de templar', 'Los cortes y barrenos se hacen antes del templado.'],
      ['Cambio la bisagra por una de presión que indique su ficha', { presupuesto: 500, calidad: -4 }, 'costo', 'Funciona, pero cambia el diseño aprobado', 'Puede servir si el fabricante lo permite y el cliente lo autoriza.'],
      ['Lo perforo en obra con cuidado', { presupuesto: 3500, tiempo: 2, calidad: -12 }, 'grieta', 'La hoja estalla al tocarla la broca', 'Sus esfuerzos internos se liberan de golpe.']),
    evento('4-4', '«Todo lo brillante es porcelanato»', 'Recuerda qué propiedad lo define.', 'El vendedor insiste en que el brillo lo demuestra. ¿Qué respondes?',
      ['Pido absorción y ficha técnica', { calidad: 5 }, 'documento', 'La ficha aclara el grupo de la pieza', 'Lo define la absorción de 0.5 % o menos.'],
      ['Comparo el brillo con una pieza que sí es porcelanato', { tiempo: 0.5, calidad: -4 }, 'retraso', 'Se ven iguales y no decide nada', 'Comparar ayuda poco si no se mide la propiedad correcta.'],
      ['Le creo: trae muchos años en esto', { calidad: -14, presupuesto: 3000 }, 'resbalon', 'Se instala un material distinto al pedido', 'La experiencia no reemplaza a la ficha.']),
  ],
  cierre: {
    frase: 'El porcelanato lo decide la absorción, no el brillo.',
    tablas: [{ titulo: 'Grupos por absorción (ISO 13006)', encabezados: ['Grupo', 'Absorción'], filas: [['BIa', 'Hasta 0.5 %'], ['BIb', 'Más de 0.5 a 3 %'], ['BIIa', 'Más de 3 a 6 %'], ['BIIb', 'Más de 6 a 10 %'], ['BIII', 'Más de 10 %']], nota: 'La absorción no indica la resistencia al resbalón ni a la abrasión: esas se piden y se miden aparte.' }],
    reflexion: 'Un piso cumple la absorción, pero está en una entrada donde llueve. ¿Qué otra propiedad pedirías antes de comprarlo?',
  },
});
export const PRUEBAS = [1.20, 0.54, 54, 6.5, 2.94];
