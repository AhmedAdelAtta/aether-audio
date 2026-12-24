import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

import {
  MIN_ADMIN_PASSWORD_LENGTH,
  MAX_ADMIN_PASSWORD_LENGTH,
} from '@aether/shared';

const SCRYPT_N = 131072;
const SCRYPT_R = 8;
const SCRYPT_P = 1;

const SALT_LENGTH = 32;
const KEY_LENGTH = 64;

const MAX_MEMORY = 256 * 1024 * 1024;

const HASH_VERSION = 'v1';
const HASH_PREFIX = 'scrypt';

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      KEY_LENGTH,
      {
        N: SCRYPT_N,
        r: SCRYPT_R,
        p: SCRYPT_P,
        maxmem: MAX_MEMORY,
      },
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(derivedKey);
      },
    );
  });
}

export function isValidAdminPassword(password: string): boolean {
  const length = Array.from(password).length;

  return (
    length >= MIN_ADMIN_PASSWORD_LENGTH && length <= MAX_ADMIN_PASSWORD_LENGTH
  );
}

function isAllowedPassword(
  password: string,
  allowDemoPassword: boolean,
): boolean {
  return (
    isValidAdminPassword(password) ||
    (allowDemoPassword &&
      process.env.NODE_ENV === 'development' &&
      password === '1234')
  );
}

export async function hashPassword(
  password: string,
  allowDemoPassword = false,
): Promise<string> {
  if (!isAllowedPassword(password, allowDemoPassword)) {
    throw new Error(
      `Password must contain between ${MIN_ADMIN_PASSWORD_LENGTH} and ${MAX_ADMIN_PASSWORD_LENGTH} characters.`,
    );
  }

  const salt = randomBytes(SALT_LENGTH);
  const key = await deriveKey(password, salt);

  return [
    HASH_PREFIX,
    HASH_VERSION,
    salt.toString('hex'),
    key.toString('hex'),
  ].join('$');
}

export async function verifyPassword(
  password: string,
  storedHash: string,
  allowDemoPassword = false,
): Promise<boolean> {
  if (!isAllowedPassword(password, allowDemoPassword)) {
    return false;
  }

  const parts = storedHash.split('$');

  if (parts.length !== 4) {
    return false;
  }

  const [algorithm, version, saltHex, keyHex] = parts;

  if (algorithm !== HASH_PREFIX || version !== HASH_VERSION) {
    return false;
  }

  if (!/^[0-9a-f]{64}$/.test(saltHex) || !/^[0-9a-f]{128}$/.test(keyHex)) {
    return false;
  }

  const salt = Buffer.from(saltHex, 'hex');
  const storedKey = Buffer.from(keyHex, 'hex');

  const derivedKey = await deriveKey(password, salt);

  return timingSafeEqual(storedKey, derivedKey);
}
