import { describe, expect, it, vi } from 'vitest';
import { buildNeonSafeDatabaseUrl } from './db';
import { isTransientDbConnectionError, withDbRetry } from './db-retry';

describe('buildNeonSafeDatabaseUrl', () => {
  it('adds pgbouncer=true and 30s timeouts to Neon pooler URLs', () => {
    const input =
      'postgresql://user:pass@ep-summer-salad-bdo9e54z-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require';
    const result = buildNeonSafeDatabaseUrl(input);
    const parsed = new URL(result!);
    expect(parsed.searchParams.get('pgbouncer')).toBe('true');
    expect(parsed.searchParams.get('connect_timeout')).toBe('30');
    expect(parsed.searchParams.get('pool_timeout')).toBe('30');
    expect(parsed.searchParams.get('sslmode')).toBe('require');
  });

  it('preserves higher custom timeouts and leaves non-pooler hosts without pgbouncer', () => {
    const input =
      'postgresql://user:pass@ep-summer-salad-bdo9e54z.c-8.us-east-2.aws.neon.tech/neondb?connect_timeout=45&pool_timeout=60';
    const result = buildNeonSafeDatabaseUrl(input);
    const parsed = new URL(result!);
    expect(parsed.searchParams.has('pgbouncer')).toBe(false);
    expect(parsed.searchParams.get('connect_timeout')).toBe('45');
    expect(parsed.searchParams.get('pool_timeout')).toBe('60');
  });
});

describe('withDbRetry', () => {
  it('retries once on transient Neon connection errors and resolves when the second attempt succeeds', async () => {
    const op = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("Can't reach database server at `ep-test:5432`."))
      .mockResolvedValueOnce('ok');

    await expect(withDbRetry(op, 1, 1)).resolves.toBe('ok');
    expect(op).toHaveBeenCalledTimes(2);
  });

  it('does not retry non-transient errors', async () => {
    const op = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error('Invalid query'));
    await expect(withDbRetry(op, 1, 1)).rejects.toThrow('Invalid query');
    expect(op).toHaveBeenCalledTimes(1);
    expect(isTransientDbConnectionError({ code: 'P1001' })).toBe(true);
  });
});
