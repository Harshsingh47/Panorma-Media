const TRANSIENT_PRISMA_CODES = new Set(['P1001', 'P1002', 'P1017']);

export function isTransientDbConnectionError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: unknown; message?: unknown };
  if (typeof err.code === 'string' && TRANSIENT_PRISMA_CODES.has(err.code)) {
    return true;
  }
  if (typeof err.message === 'string') {
    return (
      err.message.includes("Can't reach database server") ||
      err.message.includes('Server has closed the connection') ||
      err.message.includes('Connection pool timeout')
    );
  }
  return false;
}

/**
 * Retries a read operation once if Neon compute is waking from scale-to-zero
 * or experiences a transient initial socket drop.
 */
export async function withDbRetry<T>(
  operation: () => Promise<T>,
  retries = 1,
  delayMs = 400
): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= retries || !isTransientDbConnectionError(error)) {
        throw error;
      }
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}
