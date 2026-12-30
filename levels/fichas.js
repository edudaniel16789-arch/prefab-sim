// Fichas ficticias del Fichero de Proveedores, una por nivel (5 a 14).
// `falla` marca los campos con un problema: por qué está mal y cómo se corrige.
// Precios, plazos y propiedades son supuestos para práctica. No uses empresas, marcas ni contactos reales.
export const CAMPOS = [
  { id: 'empresa', nombre: 'Empresa y contacto' }, { id: 'producto', nombre: 'Producto y medidas' }, { id: 'propiedades', nombre: 'Propiedades declaradas' },
  { id: 'precio', nombre: 'Precio y unidad' }, { id: 'entrega', nombre: 'Entrega' }, { id: 'fuente', nombre: 'Fuente' },
];
const n2 = (n) => String(n).padStart(2, '0');
const ficha = (nivel, tema, contrato, valores, falla) => ({
  id: `p${n2(nivel)}`, nivel, tema, contrato, falla,
  valores: { empresa: `Proveedor de Práctica ${n2(nivel)} · ventas${n2(nivel)}@proveedor.invalid`, fuente: `Ficha técnica FT-${n2(nivel)}, revisión 2`, ...valores },
});

export const FICHAS = [
  ficha(5, 'Cerámicos y vidrio', 'El contrato pide porcelanato: absorción de 0.5 % o menos.', {
    producto: 'Loseta de 60 × 60 cm y 9 mm; caja con 4 piezas (1.44 m²)', propiedades: 'Absorción de agua: 3.2 %',
    precio: '$310 por m², IVA incluido. Cotizado el 12 de enero', entrega: '5 días hábiles · Mínimo 20 m² · Flete incluido', fuente: '(sin llenar)',
  }, {
    propiedades: ['3.2 % es del grupo BIIa. No cumple como porcelanato.', 'Absorción de agua: 0.3 % (grupo BIa)'],
    fuente: ['Sin ficha técnica no se puede comprobar ningún dato.', 'Ficha técnica FT-05, revisión 2'],
  }),
  ficha(6, 'Tubería y polímeros', 'El contrato pide tubo para agua caliente.', {
    producto: 'Tubo de CPVC de 19 mm, tramo de 3 m', propiedades: 'Temperatura máxima de servicio: 40 °C',
    precio: '$145 por tramo. Cotizado el 19 de enero', entrega: '3 días hábiles · Mínimo 10 tramos · Flete por cuenta del comprador',
  }, {
    propiedades: ['40 °C no alcanza para una línea de agua caliente.', 'Temperatura máxima de servicio: 82 °C, a la presión que indica la ficha'],
    precio: ['No aclara si incluye IVA: no se puede comparar con otra cotización.', '$145 por tramo, IVA incluido. Cotizado el 19 de enero'],
  }),
  ficha(7, 'Aditivos y adhesivos', 'El contrato pide un retardante para colar con calor.', {
    producto: 'Aditivo líquido para concreto, cubeta de 19 L', propiedades: 'ASTM C494 tipo C. Dosis: 200 a 400 mL por 100 kg de cemento',
    precio: '$980 por cubeta, IVA incluido. Cotizado el 26 de enero', entrega: 'Mínimo 1 cubeta · Flete incluido',
  }, {
    propiedades: ['El tipo C es acelerante. El contrato pide retardante, tipo B.', 'ASTM C494 tipo B. Dosis: 200 a 400 mL por 100 kg de cemento'],
    entrega: ['Falta el tiempo de entrega: no se puede programar el colado.', '3 días hábiles · Mínimo 1 cubeta · Flete incluido'],
  }),
  ficha(8, 'Pinturas y block', 'El contrato pide pintura para fachada, en cubeta.', {
    producto: 'Pintura color arena, presentación sin indicar', propiedades: 'Acrílica para exterior. Rendimiento: 8 m²/L por mano',
    precio: '$1,450, IVA incluido. Cotizado el 2 de febrero', entrega: '2 días hábiles · Sin mínimo · Flete por cuenta del comprador',
  }, {
    producto: ['Falta el contenido del envase: no se puede calcular cuántos comprar.', 'Pintura color arena, cubeta de 19 L'],
    precio: ['Falta la unidad: $1,450 ¿por litro, galón o cubeta?', '$1,450 por cubeta de 19 L, IVA incluido. Cotizado el 2 de febrero'],
  }),
  ficha(9, 'Paneles y geomalla', 'El contrato pide placa para una zona de regaderas.', {
    producto: 'Placa de 1.22 × 2.44 m y 12.7 mm', propiedades: 'Núcleo de yeso, para interiores secos',
    precio: '$420 por placa, IVA incluido. Cotizado el 9 de febrero', entrega: '4 días hábiles · Mínimo 10 placas · Flete incluido',
  }, { propiedades: ['El yeso se degrada con el agua. Se necesita placa cementicia y, además, impermeabilización.', 'Núcleo cementicio, para zonas húmedas. Requiere impermeabilización'] }),
  ficha(10, 'Block y mortero', 'El contrato pide block de 12 × 20 × 40 cm.', {
    producto: 'Block hueco de concreto de 15 × 20 × 40 cm', propiedades: 'Resistencia a compresión: 60 kg/cm² sobre área bruta',
    precio: '$14 por pieza, sin IVA. Cotizado el 16 de febrero', entrega: '2 días hábiles · Mínimo 500 piezas · Flete por cuenta del comprador', fuente: 'Lo dijo el vendedor por teléfono',
  }, {
    producto: ['El espesor es de 15 cm y el contrato pide 12 cm.', 'Block hueco de concreto de 12 × 20 × 40 cm'],
    fuente: ['Una llamada no es una fuente comprobable. Pide la ficha técnica.', 'Ficha técnica FT-10, revisión 2'],
  }),
  ficha(11, 'Vigueta y bovedilla', 'El contrato pide vigueta para un tablero de 4.00 m.', {
    producto: 'Vigueta pretensada de 3.60 m y bovedilla de 1.22 m', propiedades: 'Carga admisible según la tabla de la ficha, con capa de compresión de 5 cm',
    precio: '$185 por metro de vigueta, IVA incluido. Cotizado el 23 de febrero', entrega: 'Tiempo, mínimo y flete por definir',
  }, {
    producto: ['Con 3.60 m la vigueta no llega a los apoyos de un tablero de 4.00 m.', 'Vigueta pretensada de 4.00 m y bovedilla de 1.22 m'],
    entrega: ['Sin tiempo, mínimo ni flete no se puede programar el montaje.', '10 días hábiles · Mínimo 1 losa · Flete incluido, descarga por cuenta del comprador'],
  }),
  ficha(12, 'Torón y eslingas', 'El contrato pide eslingas de 2.0 t o más por ramal.', {
    empresa: 'Proveedor de Práctica 12 · Sin teléfono ni correo', producto: 'Eslinga de cable de acero de 3 m, con ojales', propiedades: 'Capacidad: 1.0 t por ramal, con etiqueta',
    precio: '$1,150 por pieza, IVA incluido. Cotizado el 2 de marzo', entrega: '6 días hábiles · Mínimo 4 piezas · Flete incluido',
  }, {
    empresa: ['Sin contacto no hay a quién reclamar ni pedir el certificado.', 'Proveedor de Práctica 12 · ventas12@proveedor.invalid'],
    propiedades: ['1.0 t es menos de lo que pide el contrato.', 'Capacidad: 2.0 t por ramal, con etiqueta y certificado'],
  }),
  ficha(13, 'Impermeabilizantes y columnas precoladas', 'El contrato pide rollo asfáltico con refuerzo de poliéster.', {
    producto: 'Rollo asfáltico prefabricado SBS de 1.00 × 10 m y 4 mm', propiedades: 'Refuerzo: sin indicar',
    precio: '$1,250 por rollo, sujeto a cambios', entrega: '4 días hábiles · Mínimo 5 rollos · Flete incluido',
  }, {
    propiedades: ['Falta el refuerzo, que es justo lo que pide el contrato.', 'Refuerzo: poliéster'],
    precio: ['No tiene fecha ni aclara el IVA.', '$1,250 por rollo, IVA incluido. Cotizado el 9 de marzo'],
  }),
  ficha(14, 'Recubrimientos y adhesivos', 'El contrato pide adhesivo para porcelanato en fachada.', {
    producto: 'Adhesivo cementoso en polvo, saco de 20 kg', propiedades: 'Para loseta porosa, solo en interiores',
    precio: '$260 por saco, IVA incluido. Cotizado el 16 de marzo', entrega: '2 días hábiles · Mínimo 5 sacos · Flete incluido', fuente: 'Publicación en redes sociales',
  }, {
    propiedades: ['No sirve para porcelanato ni para exterior.', 'Para porcelanato, en interior y exterior'],
    fuente: ['Una publicación no respalda propiedades. Pide la ficha técnica.', 'Ficha técnica FT-14, revisión 2'],
  }),
];

/** Correcta solo si se marcan exactamente los campos con problema. */
export function revisarFicha(f, marcados) {
  const malos = Object.keys(f.falla);
  const encontrados = malos.filter((c) => marcados.has(c)).length;
  const demas = [...marcados].filter((c) => !malos.includes(c)).length;
  return { encontrados, demas, total: malos.length, estado: encontrados === malos.length && !demas ? 'verificada' : 'incompleta' };
}
