import type { ComponentProps } from 'react';

/* eslint-disable-next-line no-restricted-imports -- this is the one module allowed to reach the
   vendored shadcn textarea, which every other module imports as BaseTextarea; it is permanent by
   design, since this module is the restriction's wrapper. */
import { Textarea } from '../../../../shadcn/textarea';

export interface BaseTextareaProps extends ComponentProps<typeof Textarea> {}

export { Textarea as BaseTextarea };
