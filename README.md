# PREFAB-SIM: Desafío de Obra

Juego educativo para Construcción de Prefabricados (LIC303). Los alumnos entran con su usuario, cumplen contratos y su avance se guarda en la nube.

- **Juego:** HTML, CSS y JavaScript sin framework, publicado en GitHub Pages.
- **Cuentas y progreso:** Supabase (Auth, Postgres con RLS y una Edge Function).
- **Estado:** Mundos 1 y 2 construidos (niveles 1 a 10). Los niveles 11 a 14 aparecen como «Próximamente».
- **Liberación:** el docente decide cuándo abre cada nivel. Mira «Liberar niveles».

Los comandos se escriben en PowerShell, dentro de la carpeta del proyecto. Si Windows responde que la ejecución de scripts está deshabilitada, escribe `npm.cmd` y `npx.cmd` en lugar de `npm` y `npx`.

## Probar en tu computadora

```powershell
npm install
npm run dev
```

Abre http://localhost:8080. Esta versión simula Supabase en memoria: no toca los datos reales y se borra al cerrarla. Trae cuentas de prueba, definidas en `scripts/servidor-local.mjs`.

Para ejecutar todas las pruebas:

```powershell
npm test
```

## Publicar cambios

1. Haz el cambio y ejecuta `npm test`.
2. Súbelo:

```powershell
git add -A
git commit -m "Describe el cambio"
git push
```

GitHub prueba y publica solo. Si una prueba falla, el sitio anterior sigue en línea. Revisa el avance en la pestaña **Actions** del repositorio. Los alumnos ven la versión nueva al recargar.

### Si cambias el contenido de un nivel

Sube `version` en `levels/nivelNN.js` **y** en su fila de `levels/config.js` (por ejemplo, de `1.0.0` a `1.1.0`). Los alumnos conservan puntaje y rango, y el mapa muestra «Versión actualizada: puedes volver a jugarlo». Una partida a medias de la versión anterior empieza de nuevo.

### Si cambias la base de datos

Crea una migración nueva. **No edites las que ya se aplicaron** ni uses `drop` o `truncate` sobre datos de alumnos.

```powershell
npx supabase migration new describe_el_cambio
npx supabase db push --remote
```

## Agregar un nivel

Ejemplo con el nivel 5:

1. Crea `levels/nivel05.js`. Copia la forma de un nivel cuyas mecánicas se parezcan; por ejemplo, `levels/nivel04.js`.
2. En `levels/config.js`, agrega a la fila del nivel 5: `version: 'n05-1.0.0', cargar: () => import('./nivel05.js')`.
3. En `tests/mundo1.test.js`, impórtalo y agrégalo a la lista `NUEVOS`: así se revisan sus puntos, textos y presupuesto. Agrega también sus resultados numéricos. Las pruebas que usan el nivel 5 como ejemplo de «no construido» deben pasar a usar el 6.
4. Ejecuta `npm test`, juégalo con `npm run dev` y publica.
5. Ábrelo a los alumnos desde el Panel docente cuando toque la clase.

Las filas de los 14 niveles ya existen en la base: no hace falta una migración. Tampoco hay que tocar el motor, salvo que el nivel use una mecánica nueva. El progreso se identifica por `id`: nunca cambies el `id` de un nivel.

| Un nivel exporta | Para qué sirve |
|---|---|
| `id`, `version` | Identificador permanente y versión del contenido |
| `objetivoMin`, `costoBase`, `plazoMaximo`, `indicadores` | Metas de Eficiencia y tablero inicial |
| `contrato` | Texto de la pantalla inicial |
| `pasos` | Lista de `{ fase, puntos, titulo, intro, pistas, montar }` |
| `reactivos` | Nombre legible de cada reactivo para resultados y panel |
| `cierre` | Tablas, frase y pregunta de reflexión |

Mecánicas listas en `js/core/mecanicas/` (cada archivo explica arriba los datos que recibe):

| Mecánica | Qué hace el alumno |
|---|---|
| `clasificar`, `emparejar` | Lleva tarjetas a grupos o une cada elemento con su etiqueta |
| `filtro`, `preguntas` | Marca requisitos o responde casos de opción |
| `numerico`, `cadena` | Calcula con unidad o arma una conversión de unidades |
| `ordenar`, `postes`, `veta` | Ordena pasos, reparte postes o gira la fibra |
| `ficha`, `aula`, `izaje` | Examina muestras, elige acabados o planea maniobras |
| `decision`, `justificar` | Decide con consecuencias o defiende una opción con criterios |

Los puntos de cada fase deben sumar 200, 250, 250 y 200; Eficiencia aporta los otros 100.

El puntaje para desbloquear el siguiente nivel está solo en `levels/config.js` (`UMBRAL_DESBLOQUEO`).

### Presupuesto base por nivel

Son montos didácticos, no precios de mercado. Se cambian en `DATOS.presupuestoBase` de cada archivo (en el Nivel 1 salen del costo de la solución B).

| Nivel | Presupuesto base | Plan inicial | Plazo máximo |
|---|---|---|---|
| 1 | $22,500 | 3 días | 5 días |
| 2 | $18,000 | 4 días | 5 días |
| 3 | $95,000 | 15 días | 20 días |
| 4 | $140,000 | 9 días | 12 días |

## Diseño

- **Colores, sombras y degradados:** todos en `css/tema.css`. Cambia ahí una variable y cambia en todo el juego.
- **Iconos y dibujos:** SVG propios en `js/core/iconos.js`, `js/core/escenas.js` y `css/obra.svg`.
- **Fuentes:** Fredoka (títulos) y Nunito (texto), ambas con licencia SIL Open Font License 1.1. Se sirven desde `css/fuentes/`, junto con sus licencias; el juego no usa servicios externos para fuentes ni scripts.
- Las animaciones se apagan si el equipo pide movimiento reducido.

## Tareas del docente

**Liberar niveles.** Panel docente → **Liberación de niveles** → activa el interruptor del nivel. Los alumnos lo ven al volver al menú o al mapa, o al recargar. Cada alumno necesita además 300 puntos en el nivel anterior. Al cerrar un nivel, vuelve a «Próximamente» y no se borra ningún puntaje. Con tu cuenta docente puedes jugar todos los niveles construidos, aunque estén cerrados.

**Restablecer la contraseña de un alumno.** Panel docente → botón **Restablecer** → escribe una contraseña temporal. Dásela en persona y pídele que la cambie en «Mi progreso».

**Dar el rol docente.** Primero regístrate en el juego como cualquier alumno. Después:

```powershell
npx supabase db query --remote "update public.profiles set role = 'docente' where username = 'TU_USUARIO'"
```

**Cambiar el código de grupo.** Las cuentas que ya existen no se afectan:

```powershell
npx supabase db query --remote "insert into public.app_config (key, value) values ('codigo_grupo', 'NUEVO_CODIGO') on conflict (key) do update set value = excluded.value"
```

Mientras no haya código, nadie puede registrarse. No lo escribas en ningún archivo: el repositorio es público.

**Borrar a un alumno.** En Supabase → Authentication → Users. Se borra también todo su progreso y no se puede deshacer.

**Pedir a todos que recarguen.** Si una versión nueva es obligatoria, sube `VERSION_JUEGO` en `levels/config.js`, publica y después cambia `version_minima` en `app_config`.

## Respaldos

Hazlos al menos al cierre de cada parcial. Contienen datos de alumnos: guárdalos en privado, nunca en el repositorio.

- **Calificaciones:** Panel docente → **Exportar CSV**.
- **Base completa** (`pg_dump` mediante la CLI; requiere Docker Desktop):

```powershell
npx supabase db dump --remote --data-only -f respaldos/datos.sql
```

## Plan gratuito: riesgo de pausa

Supabase **pausa los proyectos gratuitos que pasan cerca de una semana sin actividad**; en vacaciones es muy probable. Mientras está en pausa nadie puede entrar ni guardar, pero los datos se conservan.

- **Reactivar:** https://supabase.com/dashboard → proyecto → **Restore project**. Tarda unos minutos.
- **No lo dejes en pausa por meses:** la reactivación desde el panel tiene un plazo límite. Revisa el aviso que muestra el panel y descarga un respaldo antes de un periodo largo.
- **Antes de clases:** entra al juego uno o dos días antes para confirmar que responde.
- El plan gratuito no incluye respaldos automáticos descargables.

## Decisiones y límites conocidos

- **Sin correo.** Cada usuario se guarda en Supabase Auth como `usuario@prefabsim.invalid`, un dominio reservado que nunca tendrá buzones. Por eso la confirmación de correo está desactivada y **no hay recuperación por correo**: solo el docente restablece contraseñas.
- **El código de grupo se valida en la base**, mediante un trigger que lo borra al terminar. Por lo mismo, no se pueden crear usuarios desde el panel de Supabase; usa el registro del juego.
- **Los puntajes se calculan en el navegador.** Un alumno con conocimientos técnicos podría enviar un puntaje falso. La base solo garantiza que esté entre 0 y 1,000, que sea de su propia cuenta y que no envíe más de 5 por minuto ni 100 por día. No hay antitrampas: si un resultado parece extraño, compara duración e intentos.
- **La liberación se aplica en la pantalla del juego.** Solo el docente puede cambiarla en la base, pero un alumno con conocimientos técnicos podría leer los archivos de un nivel cerrado, porque el sitio es público. No publiques un nivel cuyo contenido deba ser secreto.
- **El avance a medias** de un nivel se guarda solo en ese dispositivo. A la nube se envía el resultado al terminar.
- **Sin conexión**, los resultados quedan en el navegador y se envían al reconectar. Si se borran los datos del navegador antes, se pierden.
- **Claves.** La clave `anon` es pública por diseño y vive en las variables de GitHub Actions. La `service_role` existe solo como secreto dentro de Supabase.
- **Datos didácticos.** Plazos, precios, STC mínimo y consecuencias de las decisiones son supuestos del juego, no datos de mercado ni normas.

## Reglas de puntuación

| Parte | Cómo se califica |
|---|---|
| Clasificar propiedades | 12.5 puntos por tarjeta, un intento |
| Filtro y solución | 60 puntos por la tabla y 40 por la solución final |
| Cálculo | 50 por reactivo; 100, 60 y 30 % según el intento; tolerancia ±2 % |
| Secuencia | Proporcional a los pasos bien ordenados entre sí; el orden invertido vale 0 |
| Postes y refuerzo | 95 según el largo bien soportado (menos duplicados y sobrantes) y 30 por el refuerzo |
| Emparejar, preguntas y veta | Los puntos de cada elemento, un intento |
| Cadena de unidades | 100, 60 y 30 % según el intento |
| Ficha perceptual | 125 entre 12 campos |
| Rediseño del aula | Piso 40, muros 40, plafón 45. La duela de madera y «solo pintura clara» dan 20 |
| Plan de izaje | Sobrecarga 0; una maniobra arriba de 75 % de la capacidad, 50 %; dos maniobras con margen, 100 %; más maniobras de las necesarias, 80 % |
| Decisiones | 50, 25 o 0 |
| Pérgola (Nivel 4) | 20 por elegir y 10 por cada criterio que sostenga la opción, hasta 50 |
| Eficiencia | Tiempo 40, presupuesto 30 (completo hasta +5 % del costo base, 0 en +25 %), pistas y errores 30 (−6 y −2) |
