import { afterEach, describe, expect, it, vi } from 'vitest';

const importFallbackLogger = async (nodeEnv: string, isServer = false) => {
  vi.stubEnv('NODE_ENV', nodeEnv);
  vi.stubEnv('SSR', isServer);
  vi.resetModules();
  return import('@/logger/fallback-logger');
};

describe('FallbackLogger', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it.each<['debug' | 'error' | 'info']>([['debug'], ['error'], ['info']])(
    'forwards %s to the console after saying that no logger is configured',
    async method => {
      expect.assertions(2);
      const notice = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const output = vi.spyOn(console, method).mockImplementation(() => undefined);
      const { FallbackLogger } = await importFallbackLogger('development');
      FallbackLogger[method]('a subject', { detail: true });
      expect(notice).toHaveBeenCalledWith(expect.stringContaining('LoggingProvider'));
      expect(output).toHaveBeenCalledWith('a subject', { detail: true });
    },
  );

  it('forwards warn to the console after saying that no logger is configured', async () => {
    expect.assertions(2);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { FallbackLogger } = await importFallbackLogger('development');
    FallbackLogger.warn('a subject', { detail: true });
    expect(warning).toHaveBeenNthCalledWith(1, expect.stringContaining('LoggingProvider'));
    expect(warning).toHaveBeenNthCalledWith(2, 'a subject', { detail: true });
  });

  it('forwards a caught error as it was caught', async () => {
    expect.assertions(1);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const output = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { FallbackLogger } = await importFallbackLogger('development');
    const caught = new Error('the upstream refused');
    FallbackLogger.error(caught);
    expect(output).toHaveBeenCalledWith(caught, undefined);
  });

  it.each<['debug' | 'error' | 'info' | 'warn']>([['debug'], ['error'], ['info'], ['warn']])(
    'emits no %s from a production browser bundle',
    async method => {
      expect.assertions(1);
      const notice = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const output = vi.spyOn(console, method).mockImplementation(() => undefined);
      const { FallbackLogger } = await importFallbackLogger('production');
      FallbackLogger[method]('a subject');
      expect([notice, output].flatMap(spy => spy.mock.calls)).toStrictEqual([]);
    },
  );

  it('forwards an error to the console from a production server bundle', async () => {
    expect.assertions(1);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const output = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { FallbackLogger } = await importFallbackLogger('production', true);
    FallbackLogger.error('a subject');
    expect(output).toHaveBeenCalledWith('a subject', undefined);
  });
});
