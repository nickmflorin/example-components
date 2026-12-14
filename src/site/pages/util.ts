import type { ActivePageMatcher, PageConfiguration } from './types';

const resolveActiveMatcher = (page: ActivePageMatcher | PageConfiguration): ActivePageMatcher => {
  if (page instanceof RegExp) {
    return page;
  }
  return 'matcher' in page ? (page.navigation?.activeMatcher ?? page.matcher) : page;
};

/**
 * Returns whether or not the provided page, defined as either a page configuration model,
 * {@link PageConfiguration}, or the {@link ActivePageMatcher} associated with a page configuration
 * model, is active for the provided pathname, {@link string}.
 */
export const isPageActive = (
  page: ActivePageMatcher | PageConfiguration,
  pathname: string,
): boolean => {
  const activeMatcher = resolveActiveMatcher(page);
  return activeMatcher instanceof RegExp
    ? activeMatcher.test(pathname)
    : activeMatcher.some(matcher => matcher.test(pathname));
};
