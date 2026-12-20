import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import { STATUS } from '../../features/asyncEntry';

/**
 * Decide qué mostrar según el estado de una carga: skeleton (idle/loading), ErrorState con
 * "Reintentar" (failed) o el contenido (succeeded). Evita repetir esta lógica en cada página.
 */
export default function AsyncContent({ status, error, onRetry, loadingLabel, backTo, backLabel, children }) {
  if (status === STATUS.FAILED) {
    return <ErrorState error={error} onRetry={onRetry} backTo={backTo} backLabel={backLabel} />;
  }
  if (status !== STATUS.SUCCEEDED) return <LoadingState label={loadingLabel} />;
  return children();
}
