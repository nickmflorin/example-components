export { configurePages } from './configure-pages';
export {
  hasSeveral,
  InvalidPageIdError,
  InvalidPageIdFormatError,
  MultiplePagesMatchPathError,
  NonUniquePageConfigurationError,
  PagesError,
  UnsubstitutedPlaceholderError,
} from './errors';
export type { SeveralArray, UniquePageField } from './errors';
export {
  constructConcretePath,
  createPathRegex,
  normalizePathPrefix,
  parsePathParameterNames,
} from './patterns';

export type {
  ConcretePath,
  ExcludedPathParameters,
  NormalizedPathPrefix,
  PathParameterName,
  PathParameters,
  PathRegexOptions,
  PrefixedPath,
} from './patterns';
export type {
  ActivePageMatcher,
  ConstructPathOptions,
  InferredPage,
  InferredPageId,
  InferredPageParameters,
  NavigatedPage,
  PageConfiguration,
  PageId,
  PageMatcher,
  PageNavigationConfiguration,
  PageNavigationLocation,
  PagePath,
  PagesConfiguration,
  PageWithId,
} from './types';
export { isPageActive } from './util';
