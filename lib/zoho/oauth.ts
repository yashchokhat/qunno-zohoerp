/**
 * Zoho OAuth 2.0 implementation for India data centre.
 * All token exchange and refresh is done server-side only.
 */
import { randomBytes } from 'crypto';
import {
  readTokenStore,
  writeTokenStore,
  isTokenValid,
} from './token-store';
import { logActivity } from './activity-logger';
import type { ZohoTokenResponse, ZohoTokenStore } from '@/types/zoho';

export function getZohoConfig() {
  return {
    accountsUrl: process.env.ZOHO_ACCOUNTS_URL || 'https://accounts.zoho.in',
    clientId: process.env.ZOHO_CLIENT_ID || '',
    clientSecret: process.env.ZOHO_CLIENT_SECRET || '',
    redirectUri:
      process.env.ZOHO_REDIRECT_URI ||
      'http://localhost:3000/api/zoho/callback',
    apiBaseUrl:
      process.env.ZOHO_API_BASE_URL || 'https://www.zohoapis.in/erp/v3',
    organizationId: process.env.ZOHO_ORGANIZATION_ID || '',
  };
}

// OAuth scopes for Zoho ERP API v3 (Official service prefix is ERP., not ZohoERP.)
// Reference: https://www.zoho.com/erp/api/v3/oauth/#scopes
export const DEFAULT_ERP_SCOPES = [
  'ERP.settings.READ',
  'ERP.contacts.READ',
  'ERP.contacts.CREATE',
  'ERP.contacts.UPDATE',
  'ERP.items.READ',
  'ERP.items.CREATE',
  'ERP.salesorders.READ',
  'ERP.salesorders.CREATE',
  'ERP.invoices.READ',
].join(',');

export const ZOHO_SCOPES = process.env.ZOHO_SCOPES || DEFAULT_ERP_SCOPES;

/**
 * Generate a cryptographically secure OAuth state value.
 */
export function generateOAuthState(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Build the Zoho OAuth authorization URL.
 */
export function buildAuthorizationUrl(state: string, customScope?: string): string {
  const config = getZohoConfig();
  const scope = customScope || process.env.ZOHO_SCOPES || DEFAULT_ERP_SCOPES;
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: config.clientId,
    scope,
    redirect_uri: config.redirectUri,
    access_type: 'offline', // Request refresh token
    state,
    prompt: 'consent',
  });

  return `${config.accountsUrl}/oauth/v2/auth?${params.toString()}`;
}

/**
 * Exchange authorization code for access + refresh tokens.
 * Called once after user approves OAuth consent.
 */
export async function exchangeCodeForTokens(
  code: string,
  accountsServerUrl?: string,
): Promise<ZohoTokenStore> {
  const config = getZohoConfig();
  const accountsUrl = accountsServerUrl || config.accountsUrl;

  if (!config.clientId) {
    throw new Error('ZOHO_CLIENT_ID is not configured in .env.local');
  }
  if (!config.clientSecret) {
    throw new Error('ZOHO_CLIENT_SECRET is missing or empty in .env.local');
  }

  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: config.clientId,
    client_secret: config.clientSecret,
    redirect_uri: config.redirectUri,
    code,
  });

  const tokenEndpoint = `${accountsUrl}/oauth/v2/token`;
  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  const rawText = await response.text();
  let data: (ZohoTokenResponse & { error?: string; error_description?: string; message?: string }) | null = null;
  try {
    data = JSON.parse(rawText);
  } catch {
    logActivity({
      operation: 'OAuth Token Exchange',
      endpoint: tokenEndpoint,
      status: 'error',
      statusCode: response.status,
      message: `Token exchange invalid response format: ${rawText.slice(0, 200)}`,
    });
    throw new Error(`Token exchange failed (${response.status}): ${rawText.slice(0, 100)}`);
  }

  if (!response.ok || data?.error || !data?.access_token) {
    const errorDetail =
      data?.error_description ||
      data?.error ||
      data?.message ||
      `HTTP ${response.status}: ${rawText.slice(0, 150)}`;

    logActivity({
      operation: 'OAuth Token Exchange',
      endpoint: tokenEndpoint,
      status: 'error',
      statusCode: response.status,
      message: `Token exchange rejected: ${errorDetail}`,
    });

    console.error('[Zoho Token Exchange Error Payload]:', data || rawText);
    throw new Error(`Zoho error: ${errorDetail}`);
  }

  const store: ZohoTokenStore = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + (data.expires_in || 3600) * 1000,
  };

  writeTokenStore(store);

  logActivity({
    operation: 'OAuth Token Exchange',
    endpoint: tokenEndpoint,
    status: 'success',
    message: 'Successfully obtained access and refresh tokens',
  });

  return store;
}

/**
 * Refresh the access token using the stored refresh token.
 */
export async function refreshAccessToken(): Promise<ZohoTokenStore> {
  const store = readTokenStore();

  if (!store?.refresh_token) {
    throw new Error('No refresh token available. Re-authorization required.');
  }

  const config = getZohoConfig();

  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: config.clientId,
    client_secret: config.clientSecret,
    refresh_token: store.refresh_token,
  });

  const response = await fetch(`${config.accountsUrl}/oauth/v2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  const rawText = await response.text();
  let data: (ZohoTokenResponse & { error?: string; error_description?: string; message?: string }) | null = null;
  try {
    data = JSON.parse(rawText);
  } catch {
    logActivity({
      operation: 'Token Refresh',
      endpoint: `${config.accountsUrl}/oauth/v2/token`,
      status: 'error',
      statusCode: response.status,
      message: `Token refresh invalid response format: ${rawText.slice(0, 150)}`,
      retryable: false,
    });
    throw new Error(`Token refresh failed (${response.status}): ${rawText.slice(0, 100)}`);
  }

  if (!response.ok || data?.error || !data?.access_token) {
    const errorMsg = data?.error_description || data?.error || data?.message || `HTTP ${response.status}`;
    logActivity({
      operation: 'Token Refresh',
      endpoint: `${config.accountsUrl}/oauth/v2/token`,
      status: 'error',
      statusCode: response.status,
      message: `Token refresh failed from Zoho: ${errorMsg}`,
      retryable: false,
    });
    console.error('[Zoho Token Refresh Error Payload]:', data || rawText);
    throw new Error(`Token refresh failed: ${errorMsg}`);
  }

  const updatedStore: ZohoTokenStore = {
    ...store,
    access_token: data.access_token,
    expires_at: Date.now() + (data.expires_in || 3600) * 1000,
    // Refresh token may be rotated
    refresh_token: data.refresh_token ?? store.refresh_token,
  };

  writeTokenStore(updatedStore);

  logActivity({
    operation: 'Token Refresh',
    endpoint: `${config.accountsUrl}/oauth/v2/token`,
    status: 'success',
    message: 'Access token refreshed successfully',
  });

  return updatedStore;
}

/**
 * Get a valid access token, refreshing if expired.
 * Throws if not connected or refresh fails.
 */
export async function getValidAccessToken(): Promise<string> {
  let store = readTokenStore();

  if (!store) {
    throw new Error('Not connected to Zoho. Please complete OAuth authorization.');
  }

  if (!isTokenValid(store)) {
    store = await refreshAccessToken();
  }

  return store.access_token;
}

/**
 * Revoke tokens and clear the store.
 */
export async function revokeAccess(): Promise<void> {
  const store = readTokenStore();
  const config = getZohoConfig();

  if (store?.refresh_token) {
    try {
      const params = new URLSearchParams({ token: store.refresh_token });
      await fetch(`${config.accountsUrl}/oauth/v2/token/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
      });
    } catch {
      // Best-effort revocation
    }
  }

  const { clearTokenStore } = await import('./token-store');
  clearTokenStore();

  logActivity({
    operation: 'Token Revocation',
    endpoint: `${config.accountsUrl}/oauth/v2/token/revoke`,
    status: 'success',
    message: 'Zoho access revoked and tokens cleared',
  });
}

export function getConnectionStatus(): {
  connected: boolean;
  hasRefreshToken: boolean;
  expiresAt: string | null;
  organizationId: string | null;
} {
  const store = readTokenStore();
  if (!store) {
    return {
      connected: false,
      hasRefreshToken: false,
      expiresAt: null,
      organizationId: null,
    };
  }
  return {
    connected: isTokenValid(store),
    hasRefreshToken: Boolean(store.refresh_token),
    expiresAt: new Date(store.expires_at).toISOString(),
    organizationId: store.organization_id ?? process.env.ZOHO_ORGANIZATION_ID ?? null,
  };
}

export function isLiveZohoConnected(): boolean {
  const status = getConnectionStatus();
  return Boolean(status.connected && status.organizationId);
}
