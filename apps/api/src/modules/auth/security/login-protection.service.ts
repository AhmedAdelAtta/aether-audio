import {
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

interface AttemptWindow {
  attempts: number;
  expiresAt: number;
}

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const MAX_TRACKED_IPS = 10000;
const MAX_CONCURRENT_OPERATIONS = 2;

@Injectable()
export class LoginProtectionService {
  private readonly attempts = new Map<string, AttemptWindow>();

  private activeOperations = 0;

  private removeExpiredWindows(now: number): void {
    for (const [key, window] of this.attempts) {
      if (window.expiresAt <= now) {
        this.attempts.delete(key);
      }
    }
  }

  private registerAttempt(ipAddress: string): void {
    const now = Date.now();

    let window = this.attempts.get(ipAddress);

    if (!window || window.expiresAt <= now) {
      if (this.attempts.size >= MAX_TRACKED_IPS) {
        this.removeExpiredWindows(now);
      }

      if (
        !this.attempts.has(ipAddress) &&
        this.attempts.size >= MAX_TRACKED_IPS
      ) {
        throw new HttpException(
          'Too many authentication requests.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      window = {
        attempts: 0,
        expiresAt: now + WINDOW_MS,
      };

      this.attempts.set(ipAddress, window);
    }

    if (window.attempts >= MAX_ATTEMPTS) {
      throw new HttpException(
        'Too many login attempts. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    window.attempts += 1;
  }

  async runPasswordOperation<T>(operation: () => Promise<T>): Promise<T> {
    if (this.activeOperations >= MAX_CONCURRENT_OPERATIONS) {
      throw new ServiceUnavailableException(
        'Authentication service is busy. Please try again.',
      );
    }

    this.activeOperations += 1;

    try {
      return await operation();
    } finally {
      this.activeOperations -= 1;
    }
  }

  async runLogin<T>(
    ipAddress: string,
    operation: () => Promise<T>,
  ): Promise<T> {
    this.registerAttempt(ipAddress);

    return this.runPasswordOperation(operation);
  }
}
