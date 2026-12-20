import { setupWorker } from 'msw/browser';
import { createWorker } from '../browser';

jest.mock('msw/browser', () => ({ setupWorker: jest.fn((...handlers) => ({ handlers })) }));

describe('createWorker', () => {
  it('crea el Service Worker con los 6 handlers compartidos (REST + GraphQL)', () => {
    const worker = createWorker({ scenario: '500' });
    expect(setupWorker).toHaveBeenCalledTimes(1);
    expect(worker.handlers).toHaveLength(6);
  });
});
