import { createScenarioController, resolveScenario, SCENARIO_BURST_MS, SCENARIOS } from '../scenarios';

describe('resolveScenario', () => {
  it.each(SCENARIOS)('reconoce el escenario "%s" en desarrollo', (scenario) => {
    expect(resolveScenario(`?escenario=${scenario}`, true)).toBe(scenario);
  });

  it('ignora escenarios desconocidos o ausentes', () => {
    expect(resolveScenario('?escenario=999', true)).toBeNull();
    expect(resolveScenario('', true)).toBeNull();
  });

  it('nunca se activa fuera de desarrollo', () => {
    expect(resolveScenario('?escenario=500', false)).toBeNull();
  });
});

describe('createScenarioController', () => {
  function fakeClock() {
    const clock = { time: 0, now: () => clock.time };
    return clock;
  }

  it('falla el primer intento (y su ráfaga) de cada operación; el reintento posterior responde', () => {
    const clock = fakeClock();
    const controller = createScenarioController('500', { now: clock.now, burstMs: 1000 });
    expect(controller.consume('GET /api/users', 'rest')).toBe('500');
    clock.time = 10; // doble montaje de StrictMode: misma ráfaga
    expect(controller.consume('GET /api/users', 'rest')).toBe('500');
    clock.time = 1500; // clic en "Reintentar"
    expect(controller.consume('GET /api/users', 'rest')).toBeNull();
    expect(controller.consume('BooksByGenre', 'graphql')).toBe('500');
  });

  it('graphql-error solo afecta operaciones GraphQL', () => {
    const controller = createScenarioController('graphql-error');
    expect(controller.consume('GET /api/users', 'rest')).toBeNull();
    expect(controller.consume('Book', 'graphql')).toBe('graphql-error');
  });

  it('sin escenario no simula nada', () => {
    expect(createScenarioController(null).consume('GET /api/users', 'rest')).toBeNull();
  });

  it('usa una ventana de ráfaga de 1 segundo y Date.now por defecto', () => {
    expect(SCENARIO_BURST_MS).toBe(1000);
    const controller = createScenarioController('401');
    expect(controller.consume('GET /api/stats', 'rest')).toBe('401');
  });
});
