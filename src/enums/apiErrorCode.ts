export const ApiErrorCode = {
  EmailNotVerified: "email_not_verified",
  RateLimited: "rate_limited",
  Network: "network",
  Timeout: "timeout",
} as const;

export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode];
