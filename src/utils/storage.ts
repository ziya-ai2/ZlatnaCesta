import { DEFAULT_SITE_CONFIG } from '../data/defaultSite';
import { SiteConfig, SiteSnapshot } from '../types/site';

const CONFIG_KEY = 'zc_site_config_v2';
const SNAPSHOTS_KEY = 'zc_site_snapshots_v2';
const PASS_HASH_KEY = 'zc_admin_pass_hash_v2';
const SESSION_KEY = 'zc_admin_session_v2';

export function loadSiteConfig(): SiteConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return structuredClone(DEFAULT_SITE_CONFIG);
    const parsed = JSON.parse(raw) as SiteConfig;
    if (!parsed || !Array.isArray(parsed.sections)) {
      return structuredClone(DEFAULT_SITE_CONFIG);
    }
    return {
      ...DEFAULT_SITE_CONFIG,
      ...parsed,
      settings: { ...DEFAULT_SITE_CONFIG.settings, ...parsed.settings },
      theme: { ...DEFAULT_SITE_CONFIG.theme, ...parsed.theme },
    };
  } catch {
    return structuredClone(DEFAULT_SITE_CONFIG);
  }
}

export function saveSiteConfig(config: SiteConfig, snapshotLabel?: string): SiteConfig {
  const next: SiteConfig = {
    ...config,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(CONFIG_KEY, JSON.stringify(next));

  if (snapshotLabel) {
    const snapshots = loadSnapshots();
    const entry: SiteSnapshot = {
      id: `snap-${Date.now()}`,
      timestamp: next.updatedAt,
      label: snapshotLabel,
      config: structuredClone(next),
    };
    const trimmed = [entry, ...snapshots].slice(0, 15);
    localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(trimmed));
  }
  return next;
}

export function loadSnapshots(): SiteSnapshot[] {
  try {
    const raw = localStorage.getItem(SNAPSHOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function resetSiteConfig(): SiteConfig {
  const fresh = structuredClone(DEFAULT_SITE_CONFIG);
  localStorage.setItem(CONFIG_KEY, JSON.stringify(fresh));
  return fresh;
}

async function sha256(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback for non-secure contexts
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  }
  return `fb-${h}`;
}

export function hasCustomAdminPassword(): boolean {
  return Boolean(localStorage.getItem(PASS_HASH_KEY));
}

export function isAdminAuthenticated(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === '1';
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const stored = localStorage.getItem(PASS_HASH_KEY);
  if (!stored) {
    // Default initial passcode for immediate access: zlatna2026
    if (password === 'zlatna2026') {
      sessionStorage.setItem(SESSION_KEY, '1');
      return true;
    }
    return false;
  }
  const hash = await sha256(password);
  if (hash === stored) {
    sessionStorage.setItem(SESSION_KEY, '1');
    return true;
  }
  return false;
}

export async function setAdminPassword(newPassword: string): Promise<void> {
  const hash = await sha256(newPassword);
  localStorage.setItem(PASS_HASH_KEY, hash);
  sessionStorage.setItem(SESSION_KEY, '1');
}

export function logoutAdmin(): void {
  sessionStorage.removeItem(SESSION_KEY);
}
