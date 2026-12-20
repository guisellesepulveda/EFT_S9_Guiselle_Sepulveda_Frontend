import { screen } from '@testing-library/react';
import { act } from 'react';

jest.mock('../../bootstrap', () => ({ startMocking: jest.fn() }));

async function loadMain() {
  let main;
  await jest.isolateModulesAsync(async () => {
    main = await import('../../main');
  });
  await act(() => main.ready);
}

describe('main.jsx (bootstrap de la app)', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="root"></div>';
  });

  it('arranca el backend mock y luego monta la app', async () => {
    const { startMocking } = jest.requireMock('../../bootstrap');
    startMocking.mockResolvedValue({ scenario: null });
    await loadMain();
    expect(startMocking).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('heading', { name: 'Resumen de la biblioteca' })).toBeInTheDocument();
  });

  it('si MSW no inicia, lo informa en consola y monta la app igualmente', async () => {
    const { startMocking } = jest.requireMock('../../bootstrap');
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    startMocking.mockRejectedValue(new Error('sin service worker'));
    await loadMain();
    expect(consoleError).toHaveBeenCalledWith('No fue posible iniciar el backend mock (MSW):', expect.any(Error));
    expect(await screen.findByRole('heading', { name: 'Resumen de la biblioteca' })).toBeInTheDocument();
  });
});
