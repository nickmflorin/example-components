import { createContext, use } from 'react';

export interface PageContextValue {
  readonly isScrollable: boolean;
}

export const PageContext = createContext<null | PageContextValue>(null);

/**
 * Defines whether the enclosing {@link Page}'s block-end gutter is still offered to a
 * {@link Panel}.
 *
 * A scrolling {@link Panel} withdraws the offer only from its own descendants, so two sibling
 * scrolling panels under one open offer both take it, and a page holds one scrolling {@link Panel}
 * (or {@link PageContent}) per open offer.
 */
export const PageBlockEndGutterContext = createContext(false);

/**
 * Returns the enclosing {@link Page}'s scroll contract, or `null` when there is no enclosing
 * {@link Page}.
 *
 * The null return is deliberate where the house rule otherwise has a context hook throw outside its
 * provider: {@link Panel}, which {@link PageContent} names, is usable standalone outside a
 * {@link Page}, so an absent provider is a legitimate state rather than a wiring mistake, and the
 * consumer honours its own prop instead.
 *
 * The hook `use` is React 19 and does not exist in React 18, while the package peer stays
 * `react: ">=18"` for an app pinned to React 18. The two coexist only because `auth`
 * imports no `./layout/*` subpath: the layout guide carries the rule.
 */
export const usePageContext = (): null | PageContextValue => use(PageContext);
