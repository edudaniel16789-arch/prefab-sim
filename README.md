# PREFAB-SIM: Desafío de Obra

Juego educativo para Construcción de Prefabricados (LIC303). Los alumnos entran con su usuario, cumplen contratos y su avance se guarda en la nube.

- **Juego:** HTML, CSS y JavaScript sin framework, publicado en GitHub Pages.
- **Cuentas y progreso:** Supabase (Auth, Postgres con RLS y una Edge Function).
- **Estado:** Nivel 1 jugable. Los niveles 2 a 14 aparecen como «Próximamente».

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

1. Crea `levels/nivel02.js` con la misma forma que `levels/nivel01.js`.
2. En `levels/config.js`, agrega a la fila del nivel 2: `version: '1.0.0', cargar: () => import('./nivel02.js')`.
3. Agrega sus cálculos a `tests/` y publica.

No hay que tocar el motor ni la base. El progreso se identifica por `id`: nunca cambies el `id` de un nivel.

| Un nivel exporta | Para qué sirve |
|---|---|
| `id`, `version` | Identificador permanente y versión del contenido |
| `objetivoMin`, `costoBase`, `plazoMaximo`, `indicadores` | Metas de Eficiencia y tablero inicial |
| `contrato` | Texto de la pantalla inicial |
| `pasos` | Lista de `{ fase, puntos, titulo, intro, pistas, montar }` |
| `reactivos` | Nombre legible de cada reactivo para resultados y panel |
| `cierre` | Tablas, frase y pregunta de reflexión |

Mecánicas listas en `js/core/mecanicas/`: `clasificar`, `filtro`, `numerico`, `ordenar`, `postes` y `decision`. Los puntos de cada fase deben sumar 200, 250, 250 y 200; Eficiencia aporta los otros 100.

El puntaje para desbloquear el siguiente nivel está solo en `levels/config.js` (`UMBRAL_DESBLOQUEO`).

## Tareas del docente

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
| Decisiones | 50, 25 o 0 |
| Eficiencia | Tiempo 40, presupuesto 30 (completo hasta +5 % del costo base, 0 en +25 %), pistas y errores 30 (−6 y −2) |
