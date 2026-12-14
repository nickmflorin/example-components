import type { FC } from 'react';
import { lazy, Suspense, useState } from 'react';

import type { UserMessageQueueTriggerProps } from './UserMessageQueueTrigger';

import { ErrorBoundaryCore } from '../../errors/ErrorBoundaryCore';

import { useUserMessageQueueControl } from './hooks';
import { VariantControls } from './variant-controls';

const importDrawer = () => import('./UserMessageQueueDrawer');

let drawerModule: ReturnType<typeof importDrawer> | undefined;

const loadDrawer = () => {
  drawerModule ??= importDrawer().catch((error: unknown) => {
    drawerModule = undefined;
    throw error;
  });
  return drawerModule;
};

const preloadDrawer = (): void => {
  void loadDrawer().catch(() => undefined);
};

const createLazyDrawer = () =>
  lazy(() => loadDrawer().then(module => ({ default: module.UserMessageQueueDrawer })));

let LazyDrawer = createLazyDrawer();

const closeFailedDrawer = (): void => {
  LazyDrawer = createLazyDrawer();
};

export const UserMessageQueueDrawerTrigger: FC<UserMessageQueueTriggerProps> = ({
  isShownWhenEmpty = false,
  labels,
  maxCount,
  onClick,
  onFocus,
  onPointerEnter,
  queue,
  variant,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const {
    controlProps: { 'aria-label': ariaLabel, ...controlProps },
    entries,
  } = useUserMessageQueueControl({ labels, maxCount, queue });
  const Control = VariantControls[variant];
  if (entries.length === 0 && !isShownWhenEmpty && !isOpen) {
    return null;
  }
  return (
    <>
      <Control
        aria-label={ariaLabel}
        {...props}
        {...controlProps}
        onClick={event => {
          onClick?.(event);
          setIsOpen(true);
        }}
        onFocus={event => {
          onFocus?.(event);
          preloadDrawer();
        }}
        onPointerEnter={event => {
          onPointerEnter?.(event);
          preloadDrawer();
        }}
      />
      {isOpen ? (
        <ErrorBoundaryCore
          boundaryName='UserMessageQueueDrawer'
          onError={() => {
            closeFailedDrawer();
            setIsOpen(false);
          }}
          renderFallback={() => null}
        >
          <Suspense fallback={null}>
            <LazyDrawer
              entries={entries}
              labels={labels}
              onClose={() => setIsOpen(false)}
              queue={queue}
            />
          </Suspense>
        </ErrorBoundaryCore>
      ) : null}
    </>
  );
};
