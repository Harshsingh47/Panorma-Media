import { describe, expect, it } from 'vitest';
import {
  getClearSessionCookieOptions,
  getSessionCookieOptions,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './session';

describe('session auth and password hashing', () => {
  it('hashes and verifies passwords with bcrypt', async () => {
    const hash = await hashPassword('SecretPass123!');
    expect(hash).not.toBe('SecretPass123!');
    expect(await verifyPassword('SecretPass123!', hash)).toBe(true);
    expect(await verifyPassword('WrongPass', hash)).toBe(false);
  });

  it('signs and verifies HS256 JWT tokens and rejects tampered tokens', () => {
    const token = signSessionToken({
      userId: 'user-1',
      email: 'owner@example.org',
      role: 'STATION_OWNER',
    });

    const verified = verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.userId).toBe('user-1');
    expect(verified?.role).toBe('STATION_OWNER');

    const tampered = `${token.slice(0, -4)}XXXX`;
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it('sets Express cookie maxAge in milliseconds for 7 days and clears with matching attributes', () => {
    const opts = getSessionCookieOptions();
    expect(opts.maxAge).toBe(7 * 24 * 60 * 60 * 1000);
    expect(opts.httpOnly).toBe(true);
    expect(opts.sameSite).toBe('lax');
    expect(opts.path).toBe('/');

    const clearOpts = getClearSessionCookieOptions();
    expect(clearOpts).not.toHaveProperty('maxAge');
    expect(clearOpts.path).toBe('/');
  });
});
