import type { FC } from 'react';

import { motion } from 'motion/react';

import type { HTMLMotionProps } from 'motion/react';

import { ListItem } from '../lists';

export type FileListItemProps = HTMLMotionProps<'li'>;

export const FileListItem: FC<FileListItemProps> = ({ className, ...props }) => (
  <ListItem asChild className={className}>
    <motion.li
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
      initial={{ opacity: 0 }}
      layout
      transition={{ duration: 0.25, ease: 'easeOut' }}
      {...props}
    />
  </ListItem>
);
