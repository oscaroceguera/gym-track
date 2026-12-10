# Changelog

Todos los cambios relevantes de GymTrack se registran en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/). Aún no hay versiones publicadas: todo está en `[Unreleased]`, agrupado por fase del [roadmap](specs/roadmap.md).

## [Unreleased]

### Agregado

- **Fase 13 — Exportar y compartir** (#18): exportar todos los datos del usuario en JSON y CSV; hacer pública una rutina y compartirla por enlace; copiar una rutina compartida a mi cuenta.
- **Fase 12 — Offline** (#17): cola de sets en IndexedDB con sincronización idempotente (ids generados en el cliente) e indicador de estado offline/pendiente.
- **Fase 11 — PWA instalable** (#16): `app/manifest.ts`, íconos y service worker con caché del app shell.
- **Fase 10 — Progreso y dashboard** (#14, #15): gráfica de volumen por semana y por músculo; dashboard con último entreno, peso, nutrición del día y PRs recientes.
- **Fase 8 — Peso corporal y nutrición** (#13): registro de peso con gráfica de evolución; registro diario de calorías y proteína (carbohidratos y grasas opcionales) con resumen del día.
- **Fase 7 — Historial y PRs** (#12): historial de entrenamientos con detalle y detección automática de PRs.
- **Fase 6 — Cardio** (#11): sesiones de cardio (tipo, duración, distancia y calorías opcionales), dentro de un entreno o independientes.
- **Fase 5 — Entrenamiento de pesas** (#10): iniciar entreno desde una rutina o desde cero, registrar sets prellenados con el anterior, agregar/quitar ejercicios y finalizar.
- **Fase 4 — Rutinas** (#9): listar, crear, editar y eliminar rutinas (días de la semana + ejercicios ordenados).
- **Fase 3 — Ejercicios** (#8): catálogo base con grupo muscular, ejercicios propios y buscador/selector.
- **Fase 2 — Autenticación** (#6): registro, login y logout con email/password (Supabase Auth), rutas protegidas en `proxy.ts` y sincronización con la tabla `User`.
- **Fase 1 — Modelo de datos** (#4): Prisma sobre Supabase Postgres, primera migración, RLS y módulo de datos server-only.
- **Fase 0 — Base del proyecto** (#2): shadcn/ui con modo oscuro, layout mobile-first con navegación inferior, Vitest y Zod, `.env.example` y setup en el README.
- Herramientas de desarrollo (#1, #3, #5, #7): commitlint y git hooks, Prettier, jscpd, `pnpm typecheck`, hooks y skills de agentes.

### Cambiado

- Roadmap: se fusionaron las fases 8+9 y 13+14.

### Corregido

- Exportar: si no hay sesión, `/exportar` responde 401 en vez de redirigir (se guardaba la página de login como archivo) (#19).
- Los enlaces profundos se conservan tras el login (`?next=`), así los enlaces de rutinas compartidas sobreviven al inicio de sesión (#19).
- Exportar: los sets salen en el orden de ejercicios del entreno con su número de set (#19).
- Compartir: si `navigator.share` falla se copia al portapapeles (no al cancelar) (#19).
- CSV: la protección contra fórmulas también cubre tabulador y retorno de carro iniciales (#19).
- Rutinas: se revalida la página al compartir y se permite copiar una rutina propia (#19).
- Progreso: los chips de músculo solo muestran grupos con volumen en las 12 semanas de la gráfica; la consulta de PRs recientes está acotada (#15).
