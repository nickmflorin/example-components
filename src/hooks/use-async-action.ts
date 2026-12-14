import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useLogger } from '../components/logging/hooks/use-logger';

type AsyncActionState<F> =
  | { readonly failure: F; readonly status: 'failed' }
  | { readonly failure?: never; readonly status: 'idle' | 'pending' };

/**
 * Defines the progress of one asynchronous action, with the controls that start it and clear its
 * failure.
 *
 * @template F The failure the action holds once it fails.
 */
export interface AsyncAction<F> {
  /**
   * The failure the action holds, or `null` while it holds none.
   */
  readonly failure: F | null;
  readonly isPending: boolean;
  readonly reset: () => void;
  readonly run: () => Promise<void>;
}

/**
 * Defines the settings of one asynchronous action.
 *
 * @template F The failure the action holds once it fails.
 */
export interface UseAsyncActionOptions<F> {
  /**
   * The failure held when the action throws, since a throw yields no value.
   */
  readonly thrownFailure: NoInfer<F>;
}

/**
 * Tracks whether an asynchronous action is in flight or has failed, and supplies the call that
 * runs it.
 *
 * @template F The failure the action holds once it fails.
 *
 * @param {() => Promise<F | null>} action
 *   The work, resolving `null` on success and otherwise the failure to hold.
 * @param {UseAsyncActionOptions<F>} options The failure to hold when `action` throws.
 *
 * @returns {AsyncAction<F>} The action's progress and its controls.
 */
export const useAsyncAction = <F extends NonNullable<unknown>>(
  action: () => Promise<F | null>,
  { thrownFailure }: UseAsyncActionOptions<F>,
): AsyncAction<F> => {
  const logger = useLogger();
  const [state, setState] = useState<AsyncActionState<F>>({ status: 'idle' });
  const latest = useRef({ action, thrownFailure });

  useLayoutEffect(() => {
    latest.current = { action, thrownFailure };
  }, [action, thrownFailure]);

  const reset = useCallback(() => setState({ status: 'idle' }), []);
  const run = useCallback(async (): Promise<void> => {
    setState({ status: 'pending' });
    try {
      const failure = await latest.current.action();
      setState(failure === null ? { status: 'idle' } : { failure, status: 'failed' });
    } catch (error) {
      logger.error('An async action threw.', { error });
      setState({ failure: latest.current.thrownFailure, status: 'failed' });
    }
  }, [logger]);
  return useMemo(
    () => ({ failure: state.failure ?? null, isPending: state.status === 'pending', reset, run }),
    [reset, run, state],
  );
};
