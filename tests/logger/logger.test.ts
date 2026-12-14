import { afterEach, describe, expect, it, vi } from 'vitest';

const importLogger = async (nodeEnv: string, isServer: boolean) => {
  vi.stubEnv('NODE_ENV', nodeEnv);
  vi.stubEnv('SSR', isServer);
  vi.resetModules();
  return import('@/logger/logger');
};

describe('logger', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it.each<['debug' | 'error' | 'info' | 'warn']>([['debug'], ['error'], ['info'], ['warn']])(
    'forwards %s to the console outside a production bundle',
    async method => {
      expect.assertions(1);
      const spy = vi.spyOn(console, method).mockImplementation(() => undefined);
      const { logger } = await importLogger('development', false);
      logger[method]('a message', { detail: true });
      expect(spy).toHaveBeenCalledWith('a message', { detail: true });
    },
  );

  it.each<['debug' | 'error' | 'info' | 'warn']>([['debug'], ['error'], ['info'], ['warn']])(
    'emits no %s from a production browser bundle',
    async method => {
      expect.assertions(1);
      const spy = vi.spyOn(console, method).mockImplementation(() => undefined);
      const { logger } = await importLogger('production', false);
      logger[method]('a message');
      expect(spy).not.toHaveBeenCalled();
    },
  );

  it.each<['debug' | 'error' | 'info' | 'warn']>([['debug'], ['error'], ['info'], ['warn']])(
    'forwards %s to the console from a production server bundle',
    async method => {
      expect.assertions(1);
      const spy = vi.spyOn(console, method).mockImplementation(() => undefined);
      const { logger } = await importLogger('production', true);
      logger[method]('a message');
      expect(spy).toHaveBeenCalledWith('a message');
    },
  );
});
