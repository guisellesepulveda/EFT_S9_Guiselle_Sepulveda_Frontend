import { http, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { ApiError, codeFromStatus, request, toSerializableError } from '../http';

const respondWith = (resolver) => server.use(http.all('/api/prueba', resolver));

async function captureError(promise) {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Se esperaba un error');
}

describe('http.request', () => {
  it('devuelve payload.data en una respuesta exitosa', async () => {
    respondWith(() => HttpResponse.json({ data: { ok: true } }));
    await expect(request('/api/prueba')).resolves.toEqual({ ok: true });
  });

  it('envía el body como JSON con su Content-Type', async () => {
    let received;
    respondWith(async ({ request: req }) => {
      received = { type: req.headers.get('content-type'), body: await req.json(), method: req.method };
      return HttpResponse.json({ data: 1 });
    });
    await request('/api/prueba', { method: 'POST', body: { a: 1 } });
    expect(received).toEqual({ type: 'application/json', body: { a: 1 }, method: 'POST' });
  });

  it('con unwrap: false devuelve el payload completo, o {} si el cuerpo está vacío', async () => {
    respondWith(() => HttpResponse.json({ data: 1, extra: 2 }));
    await expect(request('/api/prueba', { unwrap: false })).resolves.toEqual({ data: 1, extra: 2 });
    respondWith(() => new HttpResponse(null, { status: 200 }));
    await expect(request('/api/prueba', { unwrap: false })).resolves.toEqual({});
  });

  it.each([
    [400, 'BAD_REQUEST'],
    [401, 'UNAUTHORIZED'],
    [403, 'FORBIDDEN'],
    [404, 'NOT_FOUND'],
    [500, 'SERVER_ERROR'],
    [503, 'SERVER_ERROR'],
    [418, 'UNKNOWN'],
  ])('un status %i se convierte en ApiError %s con el mensaje del servidor', async (status, code) => {
    respondWith(() => HttpResponse.json({ error: { message: `fallo ${status}` } }, { status }));
    const error = await captureError(request('/api/prueba'));
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status, code, message: `fallo ${status}` });
  });

  it('usa un mensaje genérico si el error no trae cuerpo JSON', async () => {
    respondWith(() => new HttpResponse('<html>', { status: 502 }));
    const error = await captureError(request('/api/prueba'));
    expect(error).toMatchObject({ code: 'SERVER_ERROR', message: 'El servidor respondió con el estado 502.', details: null });
  });

  it('un fallo de red se convierte en NETWORK_ERROR', async () => {
    respondWith(() => HttpResponse.error());
    await expect(request('/api/prueba')).rejects.toMatchObject({ code: 'NETWORK_ERROR', status: 0 });
  });

  it('una petición cancelada se convierte en ABORTED', async () => {
    respondWith(() => HttpResponse.json({ data: 1 }));
    const controller = new AbortController();
    controller.abort();
    await expect(request('/api/prueba', { signal: controller.signal })).rejects.toMatchObject({ code: 'ABORTED' });
  });

  it('un JSON malformado se convierte en INVALID_JSON', async () => {
    respondWith(() => new HttpResponse('{malformado', { status: 200, headers: { 'Content-Type': 'application/json' } }));
    await expect(request('/api/prueba')).rejects.toMatchObject({ code: 'INVALID_JSON', status: 200 });
  });

  it.each([
    ['sin la propiedad data', { otra: 1 }],
    ['con data null', { data: null }],
  ])('una respuesta %s se convierte en NO_DATA', async (_caso, payload) => {
    respondWith(() => HttpResponse.json(payload));
    await expect(request('/api/prueba')).rejects.toMatchObject({ code: 'NO_DATA' });
  });

  it('un cuerpo vacío sin unwrap también es NO_DATA', async () => {
    respondWith(() => new HttpResponse(null, { status: 204 }));
    await expect(request('/api/prueba')).rejects.toMatchObject({ code: 'NO_DATA' });
  });
});

describe('ApiError y utilidades', () => {
  it('ApiError es serializable con toJSON', () => {
    const error = new ApiError({ code: 'NOT_FOUND', status: 404, message: 'no está' });
    expect(error.toJSON()).toEqual({ name: 'ApiError', status: 404, code: 'NOT_FOUND', message: 'no está', details: null });
    expect(JSON.parse(JSON.stringify(error))).toEqual(error.toJSON());
  });

  it('ApiError usa status 0 por defecto (errores sin respuesta HTTP)', () => {
    expect(new ApiError({ code: 'NETWORK_ERROR', message: 'x' }).status).toBe(0);
  });

  it('toSerializableError normaliza errores que no son ApiError', () => {
    expect(toSerializableError(new Error('boom'))).toEqual({ name: 'Error', status: 0, code: 'UNKNOWN', message: 'boom', details: null });
    expect(toSerializableError(undefined).message).toBe('Error desconocido.');
  });

  it('codeFromStatus traduce estados HTTP', () => {
    expect(codeFromStatus(404)).toBe('NOT_FOUND');
    expect(codeFromStatus(504)).toBe('SERVER_ERROR');
    expect(codeFromStatus(409)).toBe('UNKNOWN');
  });
});
