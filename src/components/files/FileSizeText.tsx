import type { ComponentProps, FC } from 'react';

import { useLocale } from 'react-intlayer';
import type { FileSize, FormatFileSizeOptions } from '@example/lib/formatting';
import { formatFileSize } from '@example/lib/formatting';

export interface FileSizeTextProps
  extends FormatFileSizeOptions, Omit<ComponentProps<'span'>, 'children'> {
  readonly size: FileSize;
}

export const FileSizeText: FC<FileSizeTextProps> = ({ displayUnit, precision, size, ...props }) => {
  const { locale } = useLocale();
  return <span {...props}>{formatFileSize(locale, size, { displayUnit, precision })}</span>;
};
