import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

export interface ThrottleRule {
  limit: number;
  ttl: number;
}

export interface ThrottleConfig {
  default?: ThrottleRule;
}

const THROTTLE_KEY = 'throttle_config';
const DEFAULT_RULE: ThrottleRule = { ttl: 60000, limit: 60 };

/** Override the default rate limit on a controller or route handler. */
export const Throttle = (config: ThrottleConfig) =>
  SetMetadata(THROTTLE_KEY, config);

/** In-memory per-IP rate-limiting guard compatible with NestJS 12 ESM. */
@Injectable()
export class ThrottlerGuard implements CanActivate {
  private readonly hits = new Map<string, { count: number; expiresAt: number }>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const config = this.reflector.getAllAndOverride<ThrottleConfig | undefined>(
      THROTTLE_KEY,
      [context.getHandler(), context.getClass()],
    );
    const rule = config?.default ?? DEFAULT_RULE;

    const req = context.switchToHttp().getRequest<Request>();
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const key = `${ip}:${context.getClass().name}:${context.getHandler().name}`;
    const now = Date.now();

    const entry = this.hits.get(key);
    if (!entry || entry.expiresAt <= now) {
      this.hits.set(key, { count: 1, expiresAt: now + rule.ttl });
      return true;
    }

    if (entry.count >= rule.limit) {
      throw new HttpException(
        'ThrottlerException: Too Many Requests',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    entry.count += 1;
    return true;
  }
}
