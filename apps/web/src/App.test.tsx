import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const healthyResponse = {
  status: 'ok',
  service: 'rrhh-api',
  version: '0.1.0',
  timestamp: '2026-12-13T12:00:00.000Z',
  timezone: 'America/La_Paz',
  database: 'up',
  uptimeSeconds: 120,
  responseTimeMs: 4,
};

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('muestra el estado operativo cuando la API responde', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => healthyResponse,
      }),
    );

    render(<App />);

    expect(await screen.findByText('Operativo')).toBeDefined();
    expect(screen.getByText('Conectado')).toBeDefined();
    expect(screen.getByText('America/La_Paz')).toBeDefined();
  });

  it('muestra un error cuando la API no está disponible', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('sin red')));

    render(<App />);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent ?? '').toContain('No se pudo contactar la API');
  });
});
