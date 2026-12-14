/**
 * Defines where a `ui/*` module sends what it reports, as an application chooses to receive it.
 *
 * The first argument is `unknown` because a `catch` clause binds `unknown` and nothing narrower, so
 * a module logs what it caught without deciding what it is. An implementation handles each case
 * explicitly, and a call site never coerces the value to satisfy the signature.
 */
export interface Logger {
  readonly debug: (subject: unknown, payload?: Record<string, unknown>) => void;
  readonly error: (subject: unknown, payload?: Record<string, unknown>) => void;
  readonly info: (subject: unknown, payload?: Record<string, unknown>) => void;
  readonly warn: (subject: unknown, payload?: Record<string, unknown>) => void;
}
