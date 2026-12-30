// Nivel 7: Carrera contra el fraguado.
// Presupuesto base: $120,000 (didáctico, no es precio de mercado).
import { armarNivel, seleccion, calculo, ejecucion, evento, q } from './comunes.js';
import { evaporacion } from '../js/core/evaluacion.js';

// ───────── Datos (no cambiar sin avisar al docente) ─────────
export const DATOS = { presupuestoBase: 120000, dosis: 300, cemento: 350, volumen: 6, agua: 175, extra: 20, clima: { Ta: 38, Tc: 35, HR: 0.25, V: 15 } };
export function calcular(d = DATOS) {
  const kg = d.cemento * d.volumen;
  return { kg, aditivo: (kg / 100) * d.dosis / 1000, ac: d.agua / d.cemento, acExtra: (d.agua + d.extra) / d.cemento, bultos: Math.ceil(kg / 50), E: evaporacion(d.clima),
    soloViento: evaporacion({ ...d.clima, V: 4 }), soloFrio: evaporacion({ ...d.clima, Tc: 30 }), ambas: evaporacion({ ...d.clima, V: 4, Tc: 30 }) };
}
const C = calcular();

export default armarNivel({
  id: 7, version: 'n07-1.0.0', objetivoMin: 15, costoBase: DATOS.presupuestoBase, plazoMaximo: 9, diasIniciales: 4,
  contrato: {
    cliente: 'Constructora Valle Seco', descripcion: 'Hay que colar 6 m³ con 38 °C a la sombra y viento. El concreto no espera.',
    requisitos: ['Controlar la evaporación antes de usar aditivos.', 'Mantener la relación agua/cemento de 0.50.', 'Anclar varillas con el epóxico de la ficha.'],
    glosario: 'Fraguar: endurecer por una reacción química. Relación a/c: masa de agua entre masa de cemento.',
  },
  pasos: [
    seleccion('clasificar', '¿Quién endurece así?', 'Uno reacciona con agua, otro con aire y otro en minutos.', { prefijo: '1a', puntosPorTarjeta: 20, ayuda: 'Coloca cada pista en su aglomerante.', cierre: 'El cemento reacciona con agua; la cal aérea, con el CO₂ del aire.',
      zonas: [{ id: 'cemento', nombre: 'Cemento', definicion: 'Aglomerante hidráulico' }, { id: 'cal', nombre: 'Cal aérea', definicion: 'Endurece con el aire' }, { id: 'yeso', nombre: 'Yeso', definicion: 'Fragua muy rápido' }],
      tarjetas: [{ id: 'agua', texto: 'Endurece incluso bajo el agua', zona: 'cemento', porque: 'La hidratación necesita agua, no aire.' }, { id: 'co2', texto: 'Necesita CO₂ del aire', zona: 'cal', porque: 'Se carbonata lentamente.' }, { id: 'minutos', texto: 'Fragua en minutos', zona: 'yeso', porque: 'Por eso se prepara en cantidades pequeñas.' },
        { id: '28', texto: 'Su resistencia se revisa a los 28 días', zona: 'cemento', porque: 'Es la edad de referencia usual del concreto.' }, { id: 'humedad', texto: 'No es apto para zonas húmedas', zona: 'yeso', porque: 'El agua lo ablanda.' }] }),
    seleccion('preguntas', 'Pegar, retardar, acelerar', 'Un adhesivo se elige por el material que une y por su exposición.', { prefijo: '1b', cierre: 'El tipo de aditivo y su dosis se leen en la ficha.', casos: [
      q('madera', 20, 'Vas a pegar madera en interior. ¿Qué usas?', ['PVA (cola blanca)', 'Adhesivo cementoso', 'Yeso', 'Asfalto'], 'En exterior se usan poliuretano o adhesivos fenólicos.'),
      q('concreto', 20, 'Vas a unir una pieza de concreto con otra. ¿Qué usas?', ['Epóxico', 'PVA', 'Yeso', 'Cal aérea'], 'Para pegar loseta se usa adhesivo cementoso.'),
      q('acero', 20, 'Una placa de acero se pegará a concreto. ¿Qué usas?', ['Epóxico estructural', 'PVA', 'Mortero de cal', 'Silicón de baño'], 'Debe ser estructural y colocarse como indica su ficha.'),
      q('tipo-b', 20, 'En ASTM C494, ¿qué hace un aditivo tipo B?', ['Retarda el fraguado', 'Acelera el fraguado', 'Impermeabiliza', 'Da color'], 'El tipo B es retardante. El tipo C es acelerante.'),
      q('cloruros', 20, '¿Dónde debes evitar un acelerante con cloruros?', ['En concreto presforzado', 'En una banqueta sin acero', 'En bloques de relleno', 'En un firme provisional sin acero'], 'Los cloruros favorecen la corrosión del acero, y el de presfuerzo es muy sensible.'),
    ] }),

    calculo('2-1', 'Dosis de retardante', 'Primero calcula los kilogramos de cemento.', { esperado: C.aditivo, unidad: 'L', unidades: ['L', 'mL', 'kg', 'm³'], enunciado: '¿Cuántos litros de aditivo necesitas?', datos: [{ t: 'Dosis: 300 mL por cada 100 kg de cemento', supuesto: true }, 'Cemento: 350 kg/m³', 'Volumen: 6 m³'],
      diagnosticos: [{ valor: 6300, texto: 'Ese valor está en mL. Conviértelo a litros.' }, { valor: 1.05, texto: 'Esa es la dosis de 1 m³. Faltan los 6 m³.' }, { valor: 630, texto: 'Revisa: la dosis es por cada 100 kg y hay que pasar a litros.' }],
      solucion: ['Cemento: 350 × 6 = 2,100 kg', '2,100 ÷ 100 × 300 mL = 6,300 mL = 6.3 L'], lectura: 'Se mide con recipiente graduado y nunca «al tanteo».' }),
    calculo('2-2', 'Relación agua/cemento', 'Divide la masa de agua entre la de cemento.', { esperado: C.ac, unidad: 'sin unidad', unidades: ['sin unidad', 'L', 'kg', '%'], enunciado: '¿Cuál es la relación a/c?', datos: ['Agua: 175 kg/m³', 'Cemento: 350 kg/m³'], diagnosticos: [{ valor: 2, texto: 'Dividiste al revés: agua entre cemento.' }, { valor: 50, texto: 'La relación se expresa como decimal, no como porcentaje.' }],
      solucion: ['175 ÷ 350 = 0.50'], lectura: 'Es la relación de diseño que hay que cuidar.' }),
    calculo('2-3', '«Échale tantita agua»', 'Suma los 20 litros al agua original. Un litro pesa un kilogramo.', { esperado: C.acExtra, unidad: 'sin unidad', unidades: ['sin unidad', 'L', 'kg', '%'], enunciado: '¿Cuál sería la relación a/c?', datos: ['Agua: 175 kg/m³', 'Agua agregada en obra: 20 L por m³', 'Cemento: 350 kg/m³'], diagnosticos: [{ valor: 0.5, texto: 'Esa es la relación sin el agua extra.' }, { valor: 0.057, texto: 'Usaste solo el agua agregada.' }, { valor: 0.4429, texto: 'El agua se suma, no se resta.' }],
      solucion: ['(175 + 20) ÷ 350 = 0.56'], lectura: 'Sube de 0.50 a 0.56: el concreto pierde resistencia y se vuelve más poroso.' }),
    calculo('2-4', 'Bultos de cemento', 'Divide los kilogramos totales entre 50.', { esperado: C.bultos, entero: true, decimales: 0, unidad: 'bultos', unidades: ['bultos', 'kg', 'm³', 't'], enunciado: '¿Cuántos bultos de 50 kg necesitas?', datos: ['Cemento: 350 kg/m³', 'Volumen: 6 m³'], diagnosticos: [{ valor: 2100, texto: 'Esos son kilogramos. Divide entre 50.' }, { valor: 7, texto: 'Esos son los bultos de 1 m³.' }],
      solucion: ['350 × 6 = 2,100 kg', '2,100 ÷ 50 = 42 bultos'], lectura: 'Es la cantidad exacta. En una compra real agregarías desperdicio.' }),
    calculo('2-5', 'Evaporación en la superficie', 'Calcula por separado las dos potencias: 53 y 56 elevadas a 2.5.', { esperado: C.E, unidad: 'kg/m²·h', unidades: ['kg/m²·h', 'kg/m³', '°C', 'km/h'], enunciado: '¿Cuánta agua se evapora?', datos: ['Aire Ta: 38 °C', 'Concreto Tc: 35 °C', 'Humedad relativa HR: 0.25', 'Viento V: 15 km/h', '53^2.5 ≈ 20,450 · 56^2.5 ≈ 23,468'], formula: 'E = 5 [(Tc + 18)^2.5 − HR (Ta + 18)^2.5] (V + 4) × 10⁻⁶',
      diagnosticos: [{ valor: 1.0936, texto: 'Falta sumar 4 a la velocidad del viento.' }, { valor: 1.9428, texto: 'Falta restar el término de la humedad del aire.' }], solucion: ['Paréntesis: 20,450 − 0.25 × 23,468 = 14,583', '5 × 14,583 × 19 × 10⁻⁶ = 1.39 kg/m²·h', 'Fórmula de Uno, ACI 305.'], lectura: 'Pasa de 1.0: hay riesgo de fisuras por contracción plástica.' }),

    ejecucion('clima', 'Domina el clima', 'Actúa sobre el viento y sobre la temperatura del concreto.', { id: '3a-clima', max: 75, base: DATOS.clima, limite: 1.0, datos: ['Objetivo: E menor que 1.0 kg/m²·h', 'Punto de partida: 1.39 kg/m²·h'],
      medidas: [
        { id: 'viento', nombre: 'Poner rompevientos (viento de 4 km/h)', cambia: { V: 4 }, sirve: true, porque: 'es la medida que más ayuda aquí: por sí sola baja E a 0.58.' },
        { id: 'frio', nombre: 'Enfriar el concreto a 30 °C', cambia: { Tc: 30 }, sirve: true, porque: 'por sí sola baja E a 0.96, casi sin margen. Se logra con agregados a la sombra y agua fría.' },
        { id: 'agua', nombre: 'Agregar agua a la mezcla', cambia: {}, sirve: false, porque: 'no reduce la evaporación y sube la relación a/c. Nunca se hace.' },
        { id: 'tarde', nombre: 'Esperar a las 3 de la tarde (aire a 41 °C, humedad de 20 %)', cambia: { Ta: 41, HR: 0.2 }, sirve: false, porque: 'es la hora más caliente y seca. Conviene colar temprano o de noche.' },
      ], cierre: ['Con las dos medidas correctas, E baja a 0.40 kg/m²·h.', 'El límite de 1.0 es una referencia común; algunos concretos se fisuran con menos.'] }),
    ejecucion('ordenar', 'Plan para colar con calor', 'Primero la hora, luego los materiales, después el sitio y al final el curado.', { id: '3a-plan', max: 50, pasos: [
      { texto: 'Programar el colado temprano o de noche', porque: 'La hora define todo lo demás.' }, { texto: 'Enfriar agregados y agua', porque: 'Se hace antes de mezclar.' }, { texto: 'Humedecer la cimbra', porque: 'Para que no absorba el agua del concreto.' },
      { texto: 'Colocar rompevientos y sombra', porque: 'Deben estar listos antes de que llegue el concreto.' }, { texto: 'Dosificar el retardante según su ficha', porque: 'Se agrega con la mezcla, cuando el sitio está listo.' }, { texto: 'Curar de inmediato', porque: 'La superficie empieza a perder agua desde el acabado.' }],
      pregunta: '¿Siempre se retarda cuando hace calor? No: primero se controlan la temperatura y la evaporación.' }),
    ejecucion('ordenar', 'Anclaje químico', 'El polvo es el enemigo de la adherencia.', { id: '3b', max: 125, pasos: [
      { texto: 'Perforar con el diámetro y la profundidad de la ficha', porque: 'De ellos depende la capacidad del anclaje.' }, { texto: 'Limpiar el barreno', porque: 'El polvo impide que el epóxico se adhiera.' }, { texto: 'Inyectar el epóxico', porque: 'Desde el fondo, para no atrapar aire.' },
      { texto: 'Insertar la varilla', porque: 'Con giro, antes de que empiece a endurecer.' }, { texto: 'Respetar el tiempo de curado', porque: 'Cambia con la temperatura; la ficha trae la tabla.' }, { texto: 'Aplicar la carga', porque: 'Solo cuando el adhesivo ya curó.' }],
      pregunta: 'La ficha del producto manda sobre cualquier regla general.' }),

    evento('4-1', 'Concreto poco trabajable', 'Recuerda cuánto sube la relación a/c.', 'El concreto llegó rígido. El operador ofrece agregar 20 L por m³. ¿Qué haces?', ['No agrego agua. Uso un aditivo autorizado o devuelvo la olla', { presupuesto: 1500, calidad: 4 }, 'documento', 'Se recupera la trabajabilidad sin perder resistencia', 'La relación a/c se mantiene en 0.50.'],
      ['Agrego solo la mitad', { calidad: -7 }, 'riesgo', 'Se coloca mejor, pero baja la resistencia', 'Menos agua extra es menos daño, no cero.'], ['Acepto los 20 L', { presupuesto: 6000, calidad: -17 }, 'grieta', 'Los cilindros salen bajos', 'La relación sube a 0.56: baja la resistencia y hay más fisuras.']),
    evento('4-2', 'Urge descimbrar', 'Más aditivo no es más rápido de forma controlada.', 'Para ganar un día, proponen doblar la dosis de acelerante. ¿Qué decides?', ['Uso la dosis de la ficha y mido la resistencia', { presupuesto: 1200, calidad: 4 }, 'documento', 'Se descimbra con cilindros que lo respaldan', 'La resistencia medida decide, no el calendario.'],
      ['No uso acelerante y espero', { tiempo: 1, calidad: 1 }, 'retraso', 'Es seguro, pero se pierde un día', 'Funciona; había una opción más rápida e igual de segura.'], ['Doblo la dosis', { presupuesto: 5000, calidad: -15 }, 'grieta', 'Fragua antes de terminar de acomodarlo', 'La sobredosis causa fraguado irregular y fisuras.']),
    evento('4-3', 'Yeso en la regadera', 'Piensa qué le hace el agua al yeso.', 'Sobró yeso y alguien propone aplanar con él el muro de la regadera. ¿Qué haces?', ['Uso mortero de cemento e impermeabilizo', { presupuesto: 1600, calidad: 5 }, 'ok', 'El muro soporta la humedad', 'El cemento sí resiste el agua.'],
      ['Uso yeso y encima pintura para baño', { presupuesto: 900, calidad: -8 }, 'humedad', 'Aguanta unos meses y se abomba', 'La pintura no evita que el agua llegue al yeso.'], ['Uso el yeso: al secar queda duro', { presupuesto: 4500, tiempo: 1, calidad: -15 }, 'humedad', 'Se ablanda y se cae', 'El yeso no es apto para zonas húmedas.']),
    evento('4-4', '«Ya secó, ya no se cura»', 'Fraguar no es secar.', 'Al día siguiente la losa se ve seca y quieren suspender el curado. ¿Qué haces?', ['Mantengo el curado el tiempo especificado', { presupuesto: 700, calidad: 5 }, 'ok', 'La losa sigue ganando resistencia', 'El cemento necesita agua para seguir reaccionando.'],
      ['Riego una vez más y termino', { calidad: -6 }, 'riesgo', 'Ayuda poco: se seca en una hora', 'El curado debe ser continuo.'], ['Suspendo: ya está dura', { presupuesto: 4000, calidad: -15 }, 'grieta', 'Aparecen fisuras y polvo en la superficie', 'Verse seca es justo la señal de que le falta agua.']),
  ],
  cierre: { frase: 'Fraguar no es secar: el cemento reacciona con agua y la cal, con el aire.',
    tablas: [{ titulo: 'Efecto de cada medida', encabezados: ['Medida', 'E (kg/m²·h)'], filas: [['Sin medidas', '1.39'], ['Solo enfriar a 30 °C', '0.96'], ['Solo rompevientos', '0.58'], ['Ambas', '0.40']], nota: 'Cálculo con la ecuación de Uno (ACI 305).' }], reflexion: '¿Siempre conviene retardar el fraguado cuando hace calor? ¿Qué revisarías antes de comprar un aditivo?' },
});
export const PRUEBAS = [6.3, 0.50, 0.56, 42, 1.39];
