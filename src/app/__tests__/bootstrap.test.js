import { startMocking } from '../../bootstrap';
import { createWorker } from '../../mocks/browser';
import { env } from '../../config/env';

jest.mock('../../mocks/browser', () => ({ createWorker: jest.fn() }));

function fakeWorker() {
  const worker = { start: jest.fn().mockResolvedValue(undefined) };
  createWorker.mockReturnValue(worker);
  return worker;
}

const winWith = (search, extra = {}) => ({ location: { search }, ...extra });

describe('startMocking', () => {
  it('en desarrollo inicia el worker con el escenario de ?escenario=', async () => {
    const worker = fakeWorker();
    const result = await startMocking({ win: winWith('?escenario=500'), config: { isDev: true, baseUrl: '/' } });
    expect(result).toEqual({ scenario: '500' });
    expect(createWorker).toHaveBeenCalledWith({ scenario: '500' });
    expect(worker.start).toHaveBeenCalledWith({
      onUnhandledRequest: 'bypass',
      quiet: false,
      serviceWorker: { url: '/mockServiceWorker.js' },
    });
  });

  it('en preview/build inicia MSW igualmente, pero sin escenarios y en silencio', async () => {
    const worker = fakeWorker();
    const result = await startMocking({ win: winWith('?escenario=500'), config: { isDev: false, baseUrl: '/app/' } });
    expect(result).toEqual({ scenario: null });
    expect(worker.start).toHaveBeenCalledWith(expect.objectContaining({ quiet: true, serviceWorker: { url: '/app/mockServiceWorker.js' } }));
  });

  it('en Cypress no registra el Service Worker (el backend lo sirve cy.intercept)', async () => {
    const result = await startMocking({ win: winWith('', { Cypress: {} }) });
    expect(result).toEqual({ scenario: null });
    expect(createWorker).not.toHaveBeenCalled();
  });

  it('por defecto usa window y la configuración de env', async () => {
    const worker = fakeWorker();
    await startMocking();
    expect(worker.start).toHaveBeenCalledWith(expect.objectContaining({ serviceWorker: { url: `${env.baseUrl}mockServiceWorker.js` } }));
  });
});

describe('env', () => {
  it('expone isDev, isProd y baseUrl desde import.meta.env', () => {
    expect(env).toEqual({ isDev: true, isProd: false, baseUrl: '/' });
    expect(Object.isFrozen(env)).toBe(true);
  });
});
