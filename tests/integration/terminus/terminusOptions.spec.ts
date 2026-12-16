import { DependencyContainer } from 'tsyringe';
import { DataSource } from 'typeorm';
import { Metrics } from '@map-colonies/telemetry';
import { tracing } from '../../../src/common/tracing';
import { getTerminusOptions } from '../../../src/terminusOptions';
import { registerContainerValues } from '../../configurations/integration/containerConfig';

describe('terminus options', function () {
  let depContainer: DependencyContainer;

  beforeAll(async function () {
    [, depContainer] = await registerContainerValues();
  });

  afterAll(async function () {
    await depContainer.resolve(DataSource).destroy();
  });

  afterEach(function () {
    jest.restoreAllMocks();
  });

  it('should register only the health check paths', function () {
    const options = getTerminusOptions(depContainer);

    expect(Object.keys(options.healthChecks ?? {})).toEqual(['/liveness']);
  });

  it('should stop tracing and metrics when terminus calls onSignal', async function () {
    const stopTracing = jest.spyOn(tracing, 'stop').mockResolvedValue(undefined);
    const stopMetrics = jest.spyOn(Metrics.prototype, 'stop').mockResolvedValue(undefined);
    const options = getTerminusOptions(depContainer);

    await options.onSignal?.();

    expect(stopTracing).toHaveBeenCalledTimes(1);
    expect(stopMetrics).toHaveBeenCalledTimes(1);
  });
});
