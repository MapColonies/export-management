import { DependencyContainer } from 'tsyringe';
import { DataSource } from 'typeorm';
import httpStatusCodes from 'http-status-codes';
import * as supertest from 'supertest';
import { registerContainerValues } from '../../configurations/integration/containerConfig';

describe('liveness', function () {
  let app: Express.Application;
  let depContainer: DependencyContainer;

  beforeAll(async function () {
    [app, depContainer] = await registerContainerValues();
  });

  afterAll(async function () {
    await depContainer.resolve(DataSource).destroy();
  });

  afterEach(function () {
    jest.restoreAllMocks();
  });

  it.each(['/liveness', '/liveness?token=some-token', '/liveness/'])('should return 200 for GET %s', async function (path) {
    const response = await supertest.agent(app).get(path);

    expect(response.status).toBe(httpStatusCodes.OK);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('should return 500 for GET /liveness?token=some-token when the database check fails', async function () {
    jest.spyOn(depContainer.resolve(DataSource), 'query').mockRejectedValue(new Error('db down'));

    const response = await supertest.agent(app).get('/liveness?token=some-token');

    expect(response.status).toBe(httpStatusCodes.INTERNAL_SERVER_ERROR);
    expect(response.body).toEqual({ status: 'error' });
  });
});
