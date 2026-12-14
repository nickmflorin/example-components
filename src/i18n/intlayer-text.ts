import type { ReactNode } from 'react';
import { isValidElement } from 'react';

function reactNodeToPlainString(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(reactNodeToPlainString).join('');
  }
  if (isValidElement(node)) {
    const ch = (node.props as { children?: ReactNode }).children;
    return reactNodeToPlainString(ch ?? '');
  }
  return '';
}

/**
 * Resolves an Intlayer or `useIntlayer` node to a plain string for use outside JSX, such as in
 * `placeholder`, `title` and `aria-label` attributes.
 */
export function intlayerText(raw: unknown): string {
  let cur: unknown = raw;
  for (let i = 0; i < 12; i++) {
    if (cur == null) {
      return '';
    }
    if (typeof cur === 'string') {
      return cur;
    }
    if (typeof cur === 'number' || typeof cur === 'boolean') {
      return String(cur);
    }
    if (isValidElement(cur)) {
      return reactNodeToPlainString(cur);
    }
    if (typeof cur === 'object' && cur !== null && 'value' in cur) {
      cur = Reflect.get(cur, 'value');
      continue;
    }
    return '';
  }
  return '';
}
