import type { FC } from 'react';
import { use } from 'react';

import type { Status } from '../../appearance/enums';
import type { IconProps } from '../icons/Icon';

import { IconCircleContext } from '../icons/context';
import { Icon } from '../icons/Icon';

import { StatusGlyphs } from './constants';

export interface StatusIconProps extends Omit<IconProps, 'icon'> {
  readonly status: `${Status}`;
}

export const StatusIcon: FC<StatusIconProps> = ({ status, ...props }) => {
  const glyphs = StatusGlyphs[status];
  return <Icon {...props} icon={use(IconCircleContext) ? glyphs.circled : glyphs.bare} />;
};
