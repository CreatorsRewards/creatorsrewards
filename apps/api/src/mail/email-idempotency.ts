import * as crypto from 'crypto';

interface DedupRecord {
  count: number;
  windowStart: number;
}

/**
 * In-memory idempotency store that prevents duplicate sends of the same email
 * within a TTL window.
 *
 * Keyed by a SHA-256 hash of { to, templateId, variables } so that identical
 * transactional emails (e.g. a password-reset retried by the caller) are only
 * sent once per window. Lost on server restart — acceptable for MVP; can be
 * migrated to a Prisma table or Redis later.
 */
export class EmailIdempotency {
  private readonly store = new Map<string, DedupRecord>();
  private readonly ttlMs = 5 * 60 * 1000; // 5 minutes
  private readonly maxSendsPerKey = 1;

  /**
   * Computes a stable dedup key for an email. Identical inputs produce the
   * same key; different templates, recipients, or variables produce different
   * keys.
   */
  keyFor(
    to: string,
    templateId: string,
    variables: Record<string, unknown>,
  ): string {
    const payload = JSON.stringify({ to, templateId, variables });
    return crypto.createHash('sha256').update(payload).digest('hex');
  }

  /**
   * Returns true if the email may be sent (not yet sent within the TTL
   * window). Records the attempt so a subsequent call within the window
   * returns false.
   */
  recordAndCheck(key: string): boolean {
    const now = Date.now();
    const record = this.store.get(key);

    if (!record) {
      this.store.set(key, { count: 1, windowStart: now });
      return true;
    }

    // Expired window: reset and allow.
    if (now - record.windowStart > this.ttlMs) {
      this.store.set(key, { count: 1, windowStart: now });
      return true;
    }

    // Within window: only allow if under the per-key limit.
    if (record.count < this.maxSendsPerKey) {
      record.count += 1;
      return true;
    }

    return false;
  }

  /** Returns whether a key has already been used within the current TTL window. */
  isDuplicate(key: string): boolean {
    const record = this.store.get(key);
    if (!record) return false;
    if (Date.now() - record.windowStart > this.ttlMs) return false;
    return record.count >= this.maxSendsPerKey;
  }

  /** Number of keys currently tracked (useful for debugging/metrics). */
  size(): number {
    return this.store.size;
  }
}
