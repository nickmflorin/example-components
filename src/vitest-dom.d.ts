// Registers @testing-library/jest-dom matchers on vitest's types so `tsc` type-checks the component
// tests. The Matchers augmentation overrides the package's own declaration, written for an older
// Vitest, which types a matcher awaited after `.resolves` as returning the element, not a promise.
import '@testing-library/jest-dom/vitest';

import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers';

declare module 'vitest' {
  interface Matchers<R, T> extends TestingLibraryMatchers<unknown, R> {}
}
