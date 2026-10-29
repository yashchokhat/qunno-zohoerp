import { SessionOptions } from 'iron-session';

export interface SessionData {
  user?: {
    username: string;
    isAdmin: boolean;
  };
  zohoState?: string; // CSRF state for OAuth
}

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET || 'fallback-secret-change-in-production-must-be-32-chars',
  cookieName: 'zohostore-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 24 hours
  },
};
