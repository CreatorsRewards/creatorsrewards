import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import type { User } from 'src/generated/prisma/client';

type VerifiedUser = Pick<User, 'accountStatus' | 'emailVerifiedAt'>;

/**
 * Ensures the authenticated user's email is verified before allowing access.
 *
 * Requires a JWT strategy (or similar) to populate `request.user` with the
 * user record (including `accountStatus` and `emailVerifiedAt`). Apply via
 * `@UseGuards(VerifiedEmailGuard)` on protected routes once JWT auth is wired
 * up. The primary enforcement for this feature lives at sign-in: unverified
 * users cannot obtain a JWT in the first place.
 */
@Injectable()
export class VerifiedEmailGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<{ user?: VerifiedUser }>();
    const user: VerifiedUser | undefined = request.user;

    if (!user || !user.accountStatus) {
      throw new ForbiddenException('Authentication required.');
    }

    if (user.accountStatus !== 'ACTIVE' || !user.emailVerifiedAt) {
      throw new ForbiddenException(
        'Please verify your email before accessing this resource.',
      );
    }

    return true;
  }
}
