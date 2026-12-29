// CSV para Excel: comillas dobles y protección contra fórmulas escritas en un nombre.
const celda = (v) => {
  let t = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
  return `"${t.replace(/"/g, '""')}"`;
};
/** El BOM inicial hace que Excel lea bien acentos y ñ. */
export const aCSV = (filas) => `\uFEFF${filas.map((f) => f.map(celda).join(',')).join('\r\n')}`;
