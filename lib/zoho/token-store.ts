/**
 * Token store using a JSON file in the data directory.
 * In production you would use a proper secrets manager or encrypted DB.
 * Tokens are never exposed to client-side JavaScript.
 */
import fs from 'fs';
import path from 'path';
import { ZohoTokenStore } from '@/types/zoho';

const DATA_DIR = path.join(process.cwd(), '.data');
const TOKEN_FILE = path.join(DATA_DIR, 'tokens.json');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

export function readTokenStore(): ZohoTokenStore | null {
  try {
    ensureDataDir();
    if (!fs.existsSync(TOKEN_FILE)) return null;
    const raw = fs.readFileSync(TOKEN_FILE, 'utf-8');
    return JSON.parse(raw) as ZohoTokenStore;
  } catch {
    return null;
  }
}

export function writeTokenStore(store: ZohoTokenStore): void {
  ensureDataDir();
  // Write atomically via temp file
  const tmpFile = TOKEN_FILE + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), { mode: 0o600 });
  fs.renameSync(tmpFile, TOKEN_FILE);
}

export function clearTokenStore(): void {
  try {
    if (fs.existsSync(TOKEN_FILE)) {
      fs.unlinkSync(TOKEN_FILE);
    }
  } catch {
    // Best-effort
  }
}

export function isTokenValid(store: ZohoTokenStore): boolean {
  // Consider token valid if it expires more than 60 seconds from now
  return Date.now() < store.expires_at - 60_000;
}

export function getOrganizationId(): string | null {
  // Organization ID can be set via env or stored in token store
  const envOrgId = process.env.ZOHO_ORGANIZATION_ID;
  if (envOrgId) return envOrgId;
  const store = readTokenStore();
  return store?.organization_id ?? null;
}

export function setOrganizationId(orgId: string): void {
  const store = readTokenStore();
  if (store) {
    store.organization_id = orgId;
    writeTokenStore(store);
  }
}
