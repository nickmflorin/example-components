import { createContext } from 'react';

/**
 * Defines whether an icon is drawn inside an {@link IconCircle}, for an icon whose glyph differs
 * between a filled circle and the page, so that it can tell which without being told.
 */
export const IconCircleContext = createContext(false);
