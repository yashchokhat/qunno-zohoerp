/**
 * Activity logger – records API operations without logging secrets/tokens.
 */
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { ActivityLogEntry } from '@/types/zoho';

const DATA_DIR = path.join(process.cwd(), '.data');
const LOG_FILE = path.join(DATA_DIR, 'activity.json');
const MAX_ENTRIES = 200;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readLog(): ActivityLogEntry[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(LOG_FILE)) return [];
    const raw = fs.readFileSync(LOG_FILE, 'utf-8');
    return JSON.parse(raw) as ActivityLogEntry[];
  } catch {
    return [];
  }
}

function writeLog(entries: ActivityLogEntry[]): void {
  ensureDataDir();
  const tmpFile = LOG_FILE + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(entries, null, 2), { mode: 0o600 });
  fs.renameSync(tmpFile, LOG_FILE);
}

export function logActivity(
  entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>,
): void {
  try {
    const entries = readLog();
    const newEntry: ActivityLogEntry = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      ...entry,
    };
    // Prepend and keep only MAX_ENTRIES
    entries.unshift(newEntry);
    if (entries.length > MAX_ENTRIES) entries.splice(MAX_ENTRIES);
    writeLog(entries);
  } catch {
    // Non-fatal: logging must not break request handling
  }
}

export function getActivityLog(limit = 50): ActivityLogEntry[] {
  return readLog().slice(0, limit);
}

export function clearActivityLog(): void {
  try {
    if (fs.existsSync(LOG_FILE)) fs.unlinkSync(LOG_FILE);
  } catch {
    // best-effort
  }
}
