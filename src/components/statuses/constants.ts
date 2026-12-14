import { Check, CircleCheck, Ghost, Lightbulb, Siren, TrafficCone, Unplug } from 'lucide-react';

import type { IconComponentSource } from '../../lib/icons';

import { Status } from '../../appearance/enums';

/**
 * Defines the glyph each status is drawn with: bare on the page, and circled inside a filled
 * {@link IconCircle}, where the circle already frames the glyph.
 */
export const StatusGlyphs: Record<
  `${Status}`,
  { readonly bare: IconComponentSource; readonly circled: IconComponentSource }
> = {
  [Status.Empty]: { bare: Ghost, circled: Ghost },
  [Status.Error]: { bare: Unplug, circled: Unplug },
  [Status.Info]: { bare: Lightbulb, circled: Lightbulb },
  [Status.Success]: { bare: CircleCheck, circled: Check },
  [Status.Warning]: { bare: TrafficCone, circled: Siren },
};
