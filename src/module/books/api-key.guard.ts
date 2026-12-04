import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const expectedKey = process.env.ADMIN_API_KEY;
    const request = context.switchToHttp().getRequest<Request>();
    const suppliedKey = request.get('x-api-key');

    if (
      !expectedKey ||
      !suppliedKey ||
      !this.keysMatch(expectedKey, suppliedKey)
    ) {
      throw new UnauthorizedException('Invalid API key');
    }

    return true;
  }

  private keysMatch(expectedKey: string, suppliedKey: string): boolean {
    const expectedDigest = createHash('sha256').update(expectedKey).digest();
    const suppliedDigest = createHash('sha256').update(suppliedKey).digest();
    return timingSafeEqual(expectedDigest, suppliedDigest);
  }
}
