import { HealthCheck, TerminusOptions } from '@godaddy/terminus';
import { DependencyContainer } from 'tsyringe';
import { LIVENESS_PATH, SERVICES } from './common/constants';

export const getTerminusOptions = (container: DependencyContainer): TerminusOptions => ({
  healthChecks: { [LIVENESS_PATH]: container.resolve<HealthCheck>(SERVICES.HEALTH_CHECK) },
  onSignal: container.resolve('onSignal'),
});
