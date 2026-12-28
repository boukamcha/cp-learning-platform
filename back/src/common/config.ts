/** Signing key for auth tokens. There is deliberately no fallback value. */
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      'JWT_SECRET must be set to a random string of at least 32 characters (see .env.example)',
    );
  }
  return secret;
}

export const backgroundJobsEnabled = () =>
  process.env.BACKGROUND_JOBS !== 'off';
