export type ErrorCode =
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'RATE_LIMITED'
  | 'QUEUE_FULL'
  | 'TOO_MANY_ACTIVE_JOBS'
  | 'INVALID_URL'
  | 'UNSUPPORTED_HOST'
  | 'UNRESOLVABLE_HOST'
  | 'PRIVATE_ADDRESS'
  | 'ATTESTATION_REQUIRED'
  | 'ANALYSIS_NOT_FOUND'
  | 'OPTION_NOT_FOUND'
  | 'JOB_NOT_FOUND'
  | 'JOB_NOT_READY'
  | 'JOB_EXPIRED'
  | 'LOOKUP_FAILED'
  | 'PLAYLIST_UNSUPPORTED'
  | 'LIVE_UNSUPPORTED'
  | 'DURATION_LIMIT'
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_URL'
  | 'UNAVAILABLE'
  | 'PRIVATE_MEDIA'
  | 'MEMBERS_ONLY'
  | 'AGE_RESTRICTED'
  | 'LOGIN_REQUIRED'
  | 'BOT_CHECK'
  | 'GEO_BLOCKED'
  | 'DRM_PROTECTED'
  | 'ACCESS_DENIED'
  | 'RATE_LIMITED_UPSTREAM'
  | 'NO_FORMATS'
  | 'TIMEOUT'
  | 'CANCELED'
  | 'PROCESSING_FAILED'
  | 'EXTRACTOR_FAILED'
  | 'INTERNAL';

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly hint?: string;

  constructor(code: ErrorCode, status: number, message: string, hint?: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.hint = hint;
  }
}

export function badRequest(message: string, hint?: string): AppError {
  return new AppError('BAD_REQUEST', 400, message, hint);
}

export function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  return new AppError('INTERNAL', 500, 'Something went wrong while processing the request.');
}
