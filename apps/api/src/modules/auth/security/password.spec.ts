import { describe, expect, it } from 'vitest';

import { hashPassword, verifyPassword, isValidAdminPassword } from './password';

const password = 'Aether-test-password-2026!';

describe('Administrator password security', () => {
  it('accepts a valid password', () => {
    expect(isValidAdminPassword(password)).toBe(true);
  });

  it('rejects short passwords', () => {
    expect(isValidAdminPassword('short')).toBe(false);
  });

  it('rejects excessively long passwords', () => {
    expect(isValidAdminPassword('a'.repeat(129))).toBe(false);
  });

  it('accepts the minimum password length', () => {
    expect(isValidAdminPassword('a'.repeat(12))).toBe(true);
  });

  it('accepts the maximum password length', () => {
    expect(isValidAdminPassword('a'.repeat(128))).toBe(true);
  });

  it('creates a versioned password hash', async () => {
    const hash = await hashPassword(password);

    expect(hash).toMatch(/^scrypt\$v1\$[0-9a-f]{64}\$[0-9a-f]{128}$/);

    expect(hash).not.toContain(password);
  }, 15000);

  it('generates different hashes for identical passwords', async () => {
    const first = await hashPassword(password);

    const second = await hashPassword(password);

    expect(first).not.toBe(second);
  }, 15000);

  it('verifies the correct password', async () => {
    const hash = await hashPassword(password);

    expect(await verifyPassword(password, hash)).toBe(true);
  }, 15000);

  it('rejects an incorrect password', async () => {
    const hash = await hashPassword(password);

    expect(await verifyPassword('Incorrect-password-2026!', hash)).toBe(false);
  }, 15000);

  it('rejects malformed hashes', async () => {
    expect(await verifyPassword(password, 'invalid')).toBe(false);
  });

  it('rejects unsupported hash versions', async () => {
    const hash = await hashPassword(password);

    expect(await verifyPassword(password, hash.replace('$v1$', '$v99$'))).toBe(
      false,
    );
  }, 15000);

  it('rejects hashing an invalid password', async () => {
    await expect(hashPassword('short')).rejects.toThrow();
  });

  it('preserves password whitespace', async () => {
    const original = ` ${password} `;

    const hash = await hashPassword(original);

    expect(await verifyPassword(original, hash)).toBe(true);

    expect(await verifyPassword(password, hash)).toBe(false);
  }, 15000);
});
