import { useEffect, useState } from 'react';
import './App.css';

interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  timestamp: string;
  timezone: string;
  database: 'up' | 'down';
  uptimeSeconds: number;
  responseTimeMs: number;
}

function formatTimestamp(timestamp: string): string {
  return new Intl.DateTimeFormat('es-BO', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: 'America/La_Paz',
  }).format(new Date(timestamp));
}

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHealth(): Promise<void> {
      try {
        const response = await fetch('/api/health', {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        const body = (await response.json()) as HealthResponse;

        if (!response.ok && body.status !== 'degraded') {
          throw new Error(`La API respondió con HTTP ${response.status}`);
        }

        setHealth(body);
        setError(null);
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return;
        }

        setHealth(null);
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'No se pudo contactar la API del sistema',
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadHealth();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            RH
          </span>
          <div>
            <p className="brand-title">Sistema de Recursos Humanos</p>
            <p className="brand-subtitle">Base técnica de la Etapa 1</p>
          </div>
        </div>
        <span className="scope-badge">Bolivia · America/La_Paz</span>
      </header>

      <main className="content">
        <section className="hero">
          <p className="eyebrow">Fase 1 · Preparación del entorno</p>
          <h1>La base institucional empieza aquí.</h1>
          <p className="hero-copy">
            Aplicación monolítica con React, NestJS y PostgreSQL. Esta pantalla verifica que el
            frontend, la API y la conexión de datos estén disponibles.
          </p>
        </section>

        <section className="health-card" aria-labelledby="health-title">
          <div className="health-heading">
            <div>
              <p className="eyebrow">Verificación del sistema</p>
              <h2 id="health-title">Estado de los servicios</h2>
            </div>
            <span
              className={`status-pill ${
                health?.status === 'ok'
                  ? 'status-ok'
                  : health?.status === 'degraded'
                    ? 'status-warning'
                    : 'status-pending'
              }`}
              aria-live="polite"
            >
              {loading
                ? 'Consultando'
                : health?.status === 'ok'
                  ? 'Operativo'
                  : health?.status === 'degraded'
                    ? 'Degradado'
                    : 'Sin conexión'}
            </span>
          </div>

          {loading && <p className="feedback">Consultando el estado de la API...</p>}

          {error && (
            <div className="feedback feedback-error" role="alert">
              <strong>No se pudo contactar la API.</strong>
              <span>{error}</span>
            </div>
          )}

          {health && (
            <>
              <div className="metrics">
                <article className="metric">
                  <span className="metric-label">API</span>
                  <strong>{health.service}</strong>
                  <span className="metric-detail">Versión {health.version}</span>
                </article>
                <article className="metric">
                  <span className="metric-label">PostgreSQL</span>
                  <strong>{health.database === 'up' ? 'Conectado' : 'Sin conexión'}</strong>
                  <span className="metric-detail">
                    {health.database === 'up' ? 'Consultas disponibles' : 'Requiere atención'}
                  </span>
                </article>
                <article className="metric">
                  <span className="metric-label">Zona horaria</span>
                  <strong>{health.timezone}</strong>
                  <span className="metric-detail">Fechas de negocio en Bolivia</span>
                </article>
                <article className="metric">
                  <span className="metric-label">Tiempo de respuesta</span>
                  <strong>{health.responseTimeMs} ms</strong>
                  <span className="metric-detail">Verificación de base de datos</span>
                </article>
              </div>
              <p className="timestamp">
                Última verificación: {formatTimestamp(health.timestamp)} · Actividad del servidor:{' '}
                {Math.floor(health.uptimeSeconds / 60)} min
              </p>
            </>
          )}
        </section>

        <section className="next-steps">
          <h2>Alcance de esta fase</h2>
          <ul>
            <li>Monolito modular con React, NestJS y Prisma.</li>
            <li>PostgreSQL y configuración por variables de entorno.</li>
            <li>Base de seguridad de sesión y validación de configuración.</li>
            <li>Contenedores, compilación, pruebas y verificación de salud.</li>
          </ul>
        </section>
      </main>

      <footer className="footer">
        <span>Etapa 1 · Configuración de bases y saldos</span>
        <span>Entorno institucional on-premise</span>
      </footer>
    </div>
  );
}

export default App;
