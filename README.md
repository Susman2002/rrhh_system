# Sistema de Recursos Humanos

Sistema institucional de RRHH para Bolivia. Monolito modular con React, NestJS, Prisma y PostgreSQL, preparado para despliegue on-premise con Docker.

## Estado actual

Fase 1 completada: estructura del proyecto, configuración por entorno, base de seguridad, conexión a PostgreSQL, verificación de salud, pruebas y contenedores.

La Etapa 1 continúa con la Fase 2, correspondiente al modelo de datos y las migraciones. No se implementan todavía boletas ni flujos de aprobación.

Documentos de referencia:

- `AGENTS.md`: especificación de desarrollo de la Etapa 1.
- `Modelo de datos — Etapa 1.md`: modelo aprobado de las 14 tablas.
- `diagrama_er_sistema_rrhh.mmd`: diagrama entidad-relación.

## Tecnologías

- Node.js 20.19 o superior.
- React 19, Vite y TypeScript.
- NestJS 11.
- PostgreSQL 16.
- Prisma ORM 6.
- Docker y Docker Compose.

## Estructura

```text
apps/api       API NestJS y servidor de la aplicación
apps/web       Interfaz React con Vite
packages/shared  Constantes y tipos compartidos
```

En producción, NestJS sirve la API y el build de React desde el mismo proceso.

## Configuración local

1. Copiar `.env.example` a `.env`.
2. Reemplazar `POSTGRES_PASSWORD`, `DATABASE_URL`, `JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET` por valores propios.
3. Usar una contraseña de base de datos compatible con URL y secretos de al menos 32 caracteres.
4. Instalar dependencias:

```bash
npm install
npm run prisma:generate
```

5. Iniciar PostgreSQL:

```bash
npm run db:up
```

El entorno local publica PostgreSQL únicamente en `127.0.0.1:5433` para evitar conflictos con instalaciones locales en el puerto 5432.

6. Ejecutar la API y la interfaz:

```bash
npm run dev
```

Direcciones locales:

- Interfaz: `http://localhost:5173`
- API: `http://localhost:3000/api`
- Salud: `http://localhost:3000/api/health`

## Verificación

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

El endpoint `/api/health` responde `200` cuando PostgreSQL está disponible y `503` cuando la API funciona pero la base de datos no responde.

## Docker

```bash
npm run docker:up
npm run docker:logs
npm run docker:down
```

El contenedor de la aplicación publica el puerto `3000`. PostgreSQL usa el volumen `postgres_data` y solo es accesible desde la red interna de Compose.

En producción, publicar la aplicación detrás de un reverse proxy HTTPS y no exponer PostgreSQL directamente. Configurar `TRUST_PROXY=true` cuando el proxy esté delante de la aplicación.

## Seguridad

- El archivo `.env` está excluido del repositorio.
- Los secretos no deben incluirse en imágenes, código ni documentación.
- El access token se mantiene en memoria; el refresh token se enviará en cookie `HttpOnly`, `Secure` y `SameSite` con rotación.
- El bloqueo por intentos fallidos será de 10 minutos después de 5 intentos.
- No cargar datos personales reales en entornos públicos ni en el repositorio.

## Pendientes de decisión

- Bootstrap del Director, superior y departamento del `ADMIN` inicial.
- Creación inicial de las cuentas `USER_RRHH`.
- Fechas y regla de cierre de la gestión anual.
- Existencia de turnos nocturnos que crucen medianoche.
- Demás puntos listados en `AGENTS.md` y en el modelo de datos.

Estos puntos no bloquean la Fase 1 y deben permanecer parametrizables o documentados como pendientes.
