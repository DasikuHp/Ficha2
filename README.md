<div align="center">
  <h1>Ficha2</h1>
  <p>Prototipo de control horario para una horchatería: fichaje con PIN, planning semanal, calendario de cumplimiento y alertas de retrasos. Funciona entero en el navegador.</p>

  <p>
    <img alt="React" src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB">
    <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white">
    <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
    <img alt="Web Crypto" src="https://img.shields.io/badge/Web_Crypto-SHA--256-555?style=for-the-badge">
  </p>
  <p>
    <a href="https://dasikuhp.github.io/Ficha2/"><strong>Probar la demo</strong></a> ·
    <a href="https://github.com/DasikuHp/Ficha2/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/DasikuHp/Ficha2/actions/workflows/ci.yml/badge.svg"></a>
    <img alt="Todos los derechos reservados" src="https://img.shields.io/badge/licencia-todos_los_derechos_reservados-red">
  </p>
</div>

Ficha2 es la segunda versión de una app de registro de jornada pensada para una horchatería, donde los turnos cambian cada semana, y para usarse desde una tablet en el mostrador: cada empleado ficha con su PIN, y quien lleva el negocio ve las horas, el planning y los avisos cuando alguien llega tarde o se olvida de fichar.

Es un **prototipo**: no tiene servidor y los datos se guardan en el `localStorage` del navegador. Sirve para enseñar el flujo completo y validar la idea antes de montar un backend.

https://github.com/user-attachments/assets/abcdcb90-cd13-44aa-9e6d-86bfc927fe38

<sub>Aceptar el aviso de privacidad, fichar como empleado, salir y entrar como administradora para ver calendario, planning, registros, alertas y auditoría.</sub>

## Probarlo

Abre la [demo](https://dasikuhp.github.io/Ficha2/) y usa estos PIN (están también en la pantalla de acceso):

| Usuario | Rol | PIN | PIN de administración |
| :-- | :-- | :-: | :-: |
| María García | Administradora | `1234` | `0000` |
| Carlos Martínez | Empleado | `5678` | — |
| Ana López | Empleada | `9012` | — |

Después del PIN sale el lector NFC; en el prototipo se pulsa **Simular NFC**. Los datos son ficticios y se quedan en tu navegador: para empezar de cero, borra los datos del sitio.

<div align="center">
  <img src="docs/media/login.png" width="49%" alt="Pantalla de acceso con teclado de PIN">
  <img src="docs/media/panel.png" width="49%" alt="Panel de administración">
  <img src="docs/media/planning.png" width="49%" alt="Planning semanal editable">
  <img src="docs/media/registros.png" width="49%" alt="Registros con su hash SHA-256">
</div>

## Qué hace

- **Fichaje** de entrada, pausa, vuelta y salida, con el tiempo trabajado del día.
- **Planning semanal** editable por la administradora (turno por empleado y día).
- **Calendario** por empleado con un semáforo de cumplimiento del turno, con 15 minutos de tolerancia.
- **Alertas automáticas** de retraso en la entrada, salida anticipada y falta de fichaje.
- **Zona protegida**: empleados, planning y auditoría piden un segundo PIN.
- **Exportación** de los registros a JSON y purga de datos de más de 4 años.

## Stack

| Parte | Tecnología |
| :-- | :-- |
| Interfaz | React 19 (hooks), estilos en línea, iconos de Lucide |
| Build | Vite 8 |
| Datos | `localStorage` (clave `orxateria_v3`) |
| Hash | Web Crypto (`crypto.subtle.digest`, SHA-256) |
| Calidad | ESLint con las reglas de React Hooks |
| CI/CD | GitHub Actions: lint, build y despliegue en GitHub Pages |

## Cómo funciona por dentro

**Estado y persistencia.** Todo el estado vive en un objeto `data` en el componente `App` (`users`, `records`, `logs`, `alerts`, `planning`). Un `useEffect` lo guarda en `localStorage` cada vez que cambia, y al arrancar se lee con `loadData()`. Si encuentra datos de la versión anterior (`orchateria_v2`) los migra al formato nuevo.

**Acceso.** El PIN no se guarda en claro: se guarda su SHA-256 y al entrar se compara el hash de lo tecleado con el de cada usuario activo. Si el PIN se queda a medias, se borra a los 5 segundos.

**Fichajes.** Cada fichaje es un objeto `{ userId, type, ts, ip }` al que se le añade el SHA-256 de su contenido. Al fichar la entrada o la salida se compara la hora con el turno del empleado y, si se sale de la tolerancia, se crea una alerta. Un intervalo de 60 segundos revisa además quién debería haber fichado y no lo ha hecho.

**Log de auditoría.** Las entradas y salidas de sesión, los cambios de planning y las alertas generadas quedan apuntados en un log, cada entrada con su hash.

## Limitaciones (y qué haría en la versión con servidor)

Esto es lo que el prototipo **no** hace, dicho claro:

- **No cumple por sí solo el registro de jornada legal.** Los datos están en el navegador y cualquiera con acceso al equipo puede borrarlos. Haría falta un servidor con base de datos y copias.
- **El hash no hace los registros inalterables.** Cada registro lleva el SHA-256 de su contenido, pero no están encadenados ni firmados: quien cambie un registro puede recalcular su hash. Lo siguiente sería encadenarlos (cada hash incluye el anterior) y verificarlos en el servidor.
- **El PIN usa SHA-256 sin sal.** Con 4 cifras solo hay 10.000 combinaciones, así que en producción iría con sal y un algoritmo lento (PBKDF2 o Argon2) en el servidor, y con límite de intentos.
- **La red y el NFC están simulados.** La comprobación de "estás en la red del local" pone siempre la IP `192.168.1.15`, y el lector NFC es un botón. En real, la IP la comprobaría el servidor y el NFC usaría la Web NFC API o un lector USB.
- **No se pueden dar de alta empleados** desde la interfaz: los tres de ejemplo vienen en el código.

## Estructura

```
src/
  App.jsx       toda la app: datos, acceso, vista de empleado y de administración
  main.jsx      punto de entrada de React
  index.css     estilos base
docs/media/     capturas del README
.github/        CI y despliegue en GitHub Pages
```

## Probarlo en local (para revisar el proyecto)

Necesitas Node.js 20 o superior.

```bash
npm ci
npm run dev       # http://localhost:5173
npm run lint
npm run build     # genera dist/
```

## Licencia

Copyright (c) 2026 DasikuHp. **Todos los derechos reservados.** El código se puede ver como muestra de mi trabajo, pero copiarlo, modificarlo, distribuirlo o usarlo requiere una licencia de pago por escrito. Detalles en [LICENSE](LICENSE).
