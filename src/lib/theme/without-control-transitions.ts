const SuspendedTransitionsAttribute = 'data-suspend-control-transitions';

/**
 * Forces the browser to resolve the document's pending style changes now rather than at the next
 * frame.
 *
 * A transition starts from whatever styles are in force when the browser resolves a change, so a
 * change made while transitions are suspended has to be resolved before they are restored. Left to
 * the next frame, the restore resolves together with the change and the transition runs anyway.
 */
const flushStyles = (): void => {
  document.documentElement.getBoundingClientRect();
};

/**
 * Runs a change to the document's styling with every form control's transitions suspended, so the
 * controls take the new styles immediately.
 *
 * Chrome paints an autofilled control's fill through `background-color`, and the shared stylesheet
 * holds that property's transition off indefinitely because the delay is the only thing that keeps
 * the fill from showing. A change that moves a control's own background, such as a theme switched
 * at runtime, is held off with it unless the change runs through this function.
 */
export const withoutControlTransitions = (change: () => void): void => {
  document.documentElement.setAttribute(SuspendedTransitionsAttribute, '');
  try {
    change();
    flushStyles();
  } finally {
    document.documentElement.removeAttribute(SuspendedTransitionsAttribute);
  }
};
