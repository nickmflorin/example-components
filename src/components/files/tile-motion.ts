/**
 * Defines how long a tile's progress bar takes to fade once its file is stored, in seconds.
 */
export const ProgressExitSeconds = 0.2;

/**
 * Defines how long a stored file's own content takes to fade in, in seconds.
 */
export const StatusEnterSeconds = 0.25;

/**
 * Defines how long a stored file's own content waits before it begins to fade in, in seconds.
 */
export const StatusEnterDelaySeconds = ProgressExitSeconds;
