import { useEffect, useState } from 'react';

/**
 * Tracks whether an element's content overflows it along the block axis, where a null element is
 * not observed.
 */
export const useIsBlockOverflowing = (element: HTMLElement | null): boolean => {
  const [isOverflowing, setIsOverflowing] = useState(false);
  useEffect(() => {
    if (element === null) {
      return;
    }
    const measure = (): void => setIsOverflowing(element.scrollHeight > element.clientHeight);
    const resizeObserver = new ResizeObserver(measure);

    const observeContent = (): void => {
      resizeObserver.observe(element);
      [...element.children].forEach(child => resizeObserver.observe(child));
    };

    const mutationObserver = new MutationObserver(() => {
      observeContent();
      measure();
    });
    observeContent();
    mutationObserver.observe(element, { childList: true });
    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [element]);
  return element !== null && isOverflowing;
};
