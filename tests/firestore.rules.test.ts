import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;
const SAFE_URL_RE = /^(https:\/\/|http:\/\/|\/)/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateId(id: unknown): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && VALID_ID_RE.test(id);
}

function validateMessageCreate(payload: Record<string, unknown>, serverTime: number): boolean {
  const allowed = ['name', 'email', 'subject', 'message', 'read', 'createdAt'];
  const keys = Object.keys(payload);
  if (!allowed.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => allowed.includes(k))) return false;
  if (typeof payload.name !== 'string' || payload.name.length < 2 || payload.name.length > 100) return false;
  if (typeof payload.email !== 'string' || payload.email.length < 5 || payload.email.length > 150 || !EMAIL_RE.test(payload.email)) return false;
  if (typeof payload.subject !== 'string' || payload.subject.length < 2 || payload.subject.length > 200) return false;
  if (typeof payload.message !== 'string' || payload.message.length < 10 || payload.message.length > 3000) return false;
  if (payload.read !== false) return false;
  if (payload.createdAt !== serverTime) return false;
  return true;
}

function validateAnalyticsCreate(payload: Record<string, unknown>, serverTime: number): boolean {
  const required = ['eventType', 'page', 'anonymousSessionId', 'timestamp'];
  const allowed = [...required, 'contentId', 'contentTitle'];
  const keys = Object.keys(payload);
  if (!required.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => allowed.includes(k))) return false;
  if (!['page_view', 'section_view', 'project_click', 'research_pdf_click', 'cv_download', 'contact_submission'].includes(String(payload.eventType))) return false;
  if (typeof payload.page !== 'string' || payload.page.length < 1 || payload.page.length > 120) return false;
  if (typeof payload.anonymousSessionId !== 'string' || payload.anonymousSessionId.length < 4 || payload.anonymousSessionId.length > 64 || !VALID_ID_RE.test(payload.anonymousSessionId)) return false;
  if (payload.timestamp !== serverTime) return false;
  return true;
}

function validateSafeUrl(url: string): boolean {
  return url === '' || SAFE_URL_RE.test(url);
}

describe('Dirty Dozen Security Rule & Payload Invariants', () => {
  const SERVER_TIME = 1797093600000;

  it('rejects shadow fields on contact message create', () => {
    const ok = validateMessageCreate(
      { name: 'Alice', email: 'alice@example.com', subject: 'Hi', message: 'Hello there, testing!', read: false, createdAt: SERVER_TIME, isAdmin: true },
      SERVER_TIME,
    );
    assert.equal(ok, false);
  });

  it('rejects pre-marked read=true on contact message create', () => {
    const ok = validateMessageCreate(
      { name: 'Alice', email: 'alice@example.com', subject: 'Hi', message: 'Hello there, testing!', read: true, createdAt: SERVER_TIME },
      SERVER_TIME,
    );
    assert.equal(ok, false);
  });

  it('rejects forged client timestamp on contact message create', () => {
    const ok = validateMessageCreate(
      { name: 'Alice', email: 'alice@example.com', subject: 'Hi', message: 'Hello there, testing!', read: false, createdAt: 1000 },
      SERVER_TIME,
    );
    assert.equal(ok, false);
  });

  it('rejects arbitrary totalWrites/totalVisits fields on analytics create', () => {
    const ok = validateAnalyticsCreate(
      { eventType: 'page_view', page: '/', anonymousSessionId: 'sess_1234', timestamp: SERVER_TIME, totalVisits: 999999 },
      SERVER_TIME,
    );
    assert.equal(ok, false);
  });

  it('rejects oversized or unsafe document IDs', () => {
    assert.equal(validateId('a'.repeat(129)), false);
    assert.equal(validateId('bad$id'), false);
    assert.equal(validateId('valid_doc-123'), true);
  });

  it('rejects javascript: and data: URLs', () => {
    assert.equal(validateSafeUrl('javascript:alert(1)'), false);
    assert.equal(validateSafeUrl('data:text/html,<script>alert(1)</script>'), false);
    assert.equal(validateSafeUrl('https://github.com/example'), true);
    assert.equal(validateSafeUrl('/assets/cv.pdf'), true);
  });
});
