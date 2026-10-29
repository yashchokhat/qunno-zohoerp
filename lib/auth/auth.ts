import bcrypt from 'bcryptjs';

/**
 * Verify admin credentials against hashed password from environment.
 * Never returns the hash or any credential detail.
 */
export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<boolean> {
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!adminUsername || !adminPasswordHash) {
    console.error(
      '[Auth] ADMIN_USERNAME or ADMIN_PASSWORD_HASH is not configured. ' +
        'Set these in .env.local before attempting login.',
    );
    return false;
  }

  if (username !== adminUsername) {
    return false;
  }

  try {
    return await bcrypt.compare(password, adminPasswordHash);
  } catch {
    console.error('[Auth] Error comparing password hash');
    return false;
  }
}

/**
 * Hash a plaintext password.
 * Use this in the CLI setup script only — never during request handling.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Validate required environment variables.
 * Returns a list of missing variable names.
 */
export function validateEnvironment(): string[] {
  const required = [
    'ZOHO_CLIENT_ID',
    'ZOHO_CLIENT_SECRET',
    'SESSION_SECRET',
    'ADMIN_USERNAME',
    'ADMIN_PASSWORD_HASH',
  ];

  return required.filter((key) => !process.env[key]);
}

/**
 * Check if the OAuth integration is configured (has client secret).
 */
export function isZohoConfigured(): boolean {
  return Boolean(
    process.env.ZOHO_CLIENT_ID &&
      process.env.ZOHO_CLIENT_SECRET &&
      process.env.ZOHO_REDIRECT_URI,
  );
}
