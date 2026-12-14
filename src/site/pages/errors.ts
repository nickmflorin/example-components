import { humanizeList } from '@example/lib/formatting';
import type { NonEmptyArray } from '@example/lib/types';

/**
 * Defines an array holding more than one element.
 */
export type SeveralArray<T> = [T, T, ...T[]];

/**
 * Defines the fields a pages configuration requires to be unique across every page it declares.
 */
export type UniquePageField = 'id' | 'path';

export const hasSeveral = <T>(values: readonly T[]): values is SeveralArray<T> => values.length > 1;

/**
 * Defines the locale every rejection from this module renders its prose in.
 *
 * A rejection here is read by whoever wrote the configuration rather than by a visitor, and the
 * rest of each message is English, so the separators are English too instead of the reader's own
 * locale.
 */
const RejectionLocale = 'en';

const humanizeQuotedList = (values: NonEmptyArray<string>): string =>
  humanizeList(RejectionLocale, values, { formatter: value => `'${value}'` });

export abstract class PagesError extends Error {}

/**
 * An extension of {@link PagesError} that is thrown when a field required to be unique across the
 * registry is declared more than once.
 */
export class NonUniquePageConfigurationError extends PagesError {
  readonly field: UniquePageField;
  /**
   * The values declared more than once, in the order they were first declared.
   */
  readonly values: NonEmptyArray<string>;

  constructor(field: UniquePageField, values: NonEmptyArray<string>) {
    const subject = values.length === 1 ? 'a duplicate value' : 'duplicate values';
    super(
      `Detected ${subject}, ${humanizeQuotedList(values)}, for the field '${field}' in the pages ` +
        `configuration. The field '${field}' must be unique across every page.`,
    );
    this.name = 'NonUniquePageConfigurationError';
    this.field = field;
    this.values = values;
  }
}

const InvalidPageIdMessageSuffix =
  'in the pages configuration. A page identifier is hyphen-case: lowercase letters and digits, ' +
  'separated by hyphens, opening with a letter.';

/**
 * An extension of {@link PagesError} that is thrown when a page's identifier is not hyphen-case.
 */
export class InvalidPageIdFormatError extends PagesError {
  /**
   * The identifiers that are not hyphen-case.
   */
  readonly ids: NonEmptyArray<string>;

  constructor(ids: NonEmptyArray<string>) {
    const subject = ids.length === 1 ? 'an invalid page identifier' : 'invalid page identifiers';
    super(`Detected ${subject}, ${humanizeQuotedList(ids)}, ${InvalidPageIdMessageSuffix}`);
    this.name = 'InvalidPageIdFormatError';
    this.ids = ids;
  }
}

/**
 * An extension of {@link PagesError} that is thrown when a page is looked up by an identifier the
 * registry does not declare.
 */
export class InvalidPageIdError extends PagesError {
  /**
   * The identifier that matched no page.
   */
  readonly id: string;

  constructor(id: string) {
    super(`The pages configuration declares no page with the identifier '${id}'.`);
    this.name = 'InvalidPageIdError';
    this.id = id;
  }
}

/**
 * An extension of {@link PagesError} that is thrown when more than one page claims a pathname.
 */
export class MultiplePagesMatchPathError extends PagesError {
  /**
   * The identifiers of every page claiming the pathname.
   */
  readonly ids: SeveralArray<string>;
  readonly pathname: string;

  constructor(pathname: string, ids: SeveralArray<string>) {
    super(
      `Encountered several pages, ${humanizeQuotedList(ids)}, matching the pathname ` +
        `'${pathname}'. A pathname resolves to one page, so at least one of their matchers ` +
        'claims a pathname it does not own.',
    );
    this.name = 'MultiplePagesMatchPathError';
    this.ids = ids;
    this.pathname = pathname;
  }
}

/**
 * An extension of {@link PagesError} that is thrown when a placeholder survives path construction.
 *
 * A placeholder survives when the value supplied for it is absent, empty, or entirely whitespace.
 * Each would otherwise produce a URL carrying a literal `:name` segment, which resolves to nothing
 * and is discovered wherever the link is eventually followed.
 */
export class UnsubstitutedPlaceholderError extends PagesError {
  /**
   * The path as it stood after substitution, still carrying at least one placeholder.
   */
  readonly path: string;
  readonly pattern: string;

  constructor(pattern: string, path: string) {
    super(`Constructing '${pattern}' left a placeholder unsubstituted, yielding '${path}'.`);
    this.name = 'UnsubstitutedPlaceholderError';
    this.path = path;
    this.pattern = pattern;
  }
}
