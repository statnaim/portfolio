import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { AnalyticsEventType } from '../types/portfolio';
import { clampString } from '../utils/validation';

const CONSENT_KEY = 'naim_analytics_consent';
const SESSION_KEY = 'naim_anon_session';

export type AnalyticsConsent = 'accepted' | 'declined' | null;

export function getAnalyticsConsent(): AnalyticsConsent {
  try {
    const val = localStorage.getItem(CONSENT_KEY);
    if (val === 'accepted' || val === 'declined') return val;
    return null;
  } catch {
    return null;
  }
}

export function setAnalyticsConsent(consent: 'accepted' | 'declined'): void {
  try {
    localStorage.setItem(CONSENT_KEY, consent);
  } catch {
    // Ignore storage error
  }
}

function getAnonymousSessionId(): string {
  try {
    let existing = sessionStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{4,64}$/.test(existing)) {
      return existing;
    }
    const rand = Math.random().toString(36).slice(2, 10);
    existing = `s_${Date.now().toString(36)}_${rand}`;
    sessionStorage.setItem(SESSION_KEY, existing);
    return existing;
  } catch {
    return `s_${Date.now().toString(36)}`;
  }
}

export async function trackPublicEvent(params: {
  eventType: AnalyticsEventType;
  page: string;
  contentId?: string;
  contentTitle?: string;
  isAdminContext?: boolean;
}): Promise<void> {
  // Never count admin activity or admin preview browsing as public traffic
  if (params.isAdminContext) return;
  if (typeof window !== 'undefined' && window.location.pathname.includes('/admin')) return;
  if (getAnalyticsConsent() !== 'accepted') return;

  try {
    const payload: Record<string, unknown> = {
      eventType: params.eventType,
      page: clampString(params.page || '/', 120) || '/',
      anonymousSessionId: getAnonymousSessionId(),
      timestamp: serverTimestamp(),
    };
    if (params.contentId) {
      payload.contentId = clampString(params.contentId, 128);
    }
    if (params.contentTitle) {
      payload.contentTitle = clampString(params.contentTitle, 200);
    }
    await addDoc(collection(db, 'analytics'), payload);
  } catch {
    // Fail silently on analytics so visitor experience is never interrupted
  }
}
