import type { FC } from 'react';

import type { DropzoneProps } from '../input/Dropzone';
import type { FileQueueApi } from './hooks/file-queue/use-file-queue';

import { Dropzone } from '../input/Dropzone';

import { useResolvedFileQueueApi } from './hooks/use-resolved-file-queue-api';

export interface FileQueueDropzoneProps extends Omit<DropzoneProps, 'onFilesSelected'> {
  readonly queue?: FileQueueApi<unknown>;
}

export const FileQueueDropzone: FC<FileQueueDropzoneProps> = ({ queue, ...props }) => {
  const resolved = useResolvedFileQueueApi(queue);
  return <Dropzone {...props} onFilesSelected={resolved.enqueue} />;
};
