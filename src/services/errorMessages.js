/** Mensajes amigables centralizados por código de error (REST y GraphQL usan los mismos). */
export const ERROR_MESSAGES = Object.freeze({
  BAD_REQUEST: {
    title: 'Solicitud inválida (400)',
    description: 'La información solicitada no tiene un formato válido.',
  },
  UNAUTHORIZED: {
    title: 'Acceso no autorizado (401)',
    description: 'El servidor rechazó la solicitud porque requiere credenciales.',
  },
  FORBIDDEN: {
    title: 'Acceso denegado (403)',
    description: 'No tienes permisos para ver esta información.',
  },
  NOT_FOUND: {
    title: 'No encontrado (404)',
    description: 'El recurso que buscas no existe o fue eliminado.',
  },
  SERVER_ERROR: {
    title: 'Error del servidor (500)',
    description: 'El servidor tuvo un problema al procesar la solicitud. Intenta nuevamente en unos momentos.',
  },
  NETWORK_ERROR: {
    title: 'Sin conexión con el servidor',
    description: 'No fue posible comunicarse con el servidor. Revisa tu conexión e inténtalo otra vez.',
  },
  INVALID_JSON: {
    title: 'Respuesta inválida',
    description: 'El servidor respondió con un formato inesperado.',
  },
  NO_DATA: {
    title: 'Respuesta incompleta',
    description: 'El servidor respondió, pero sin los datos esperados.',
  },
  GRAPHQL_ERROR: {
    title: 'Error en la consulta de libros',
    description: 'El servicio GraphQL informó un error al resolver la consulta.',
  },
  UNKNOWN: {
    title: 'Ocurrió un error inesperado',
    description: 'No pudimos completar la solicitud.',
  },
});

/** Devuelve { title, description, detail } para un error serializado ({ code, message }). */
export function getErrorMessage(error) {
  const base = ERROR_MESSAGES[error?.code] ?? ERROR_MESSAGES.UNKNOWN;
  return { ...base, detail: error?.message ?? null };
}
