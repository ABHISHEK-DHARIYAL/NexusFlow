import { IRefreshTokenRepository } from '../interfaces/IRefreshTokenRepository';
import { TokenService } from './TokenService';
import { prisma } from '../lib/prisma';
import { UnauthorizedError, SecurityError } from '../utils/errors';
import { logger } from '../logger';

export class RefreshTokenService {
  constructor(
    private refreshTokenRepo: IRefreshTokenRepository,
    private tokenService: TokenService
  ) {}

  async createRefreshToken(userId: string, familyId?: string): Promise<{ refreshToken: string; tokenHash: string; expiresAt: Date; familyId: string }> {
    const rawToken = this.tokenService.generateRefreshToken();
    const tokenHash = this.tokenService.hashRefreshToken(rawToken);
    const tokenFamilyId = familyId || this.tokenService.generateFamilyId();
    
    // Default 30 days expiry
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await this.refreshTokenRepo.create({
      user: { connect: { id: userId } },
      tokenHash,
      familyId: tokenFamilyId,
      expiresAt,
    });

    return { refreshToken: rawToken, tokenHash, expiresAt, familyId: tokenFamilyId };
  }

  async rotateRefreshToken(rawRefreshToken: string): Promise<{
    userId: string;
    newRawRefreshToken: string;
    expiresAt: Date;
    familyId: string;
  }> {
    if (!rawRefreshToken) {
      throw new UnauthorizedError('Refresh token is required');
    }

    const tokenHash = this.tokenService.hashRefreshToken(rawRefreshToken);
    const existingToken = await this.refreshTokenRepo.findByTokenHash(tokenHash);

    if (!existingToken) {
      logger.auth.warn(`[Refresh Token] Invalid or unknown token hash provided`);
      throw new UnauthorizedError('Invalid refresh token');
    }

    // A token that was rotated only moments ago is almost certainly a
    // legitimate concurrent request (two tabs / a double page load racing
    // on the same cookie), not an attacker replaying a stolen token. Allow
    // it within a short grace window instead of revoking the whole family
    // and logging the user out.
    const REUSE_GRACE_MS = 30 * 1000;
    const withinGrace =
      existingToken.isRevoked &&
      Date.now() - new Date(existingToken.updatedAt).getTime() < REUSE_GRACE_MS &&
      new Date() <= existingToken.expiresAt;

    // If the tab or app is closed while a refresh is in flight, the browser
    // never receives the new token and comes back with the old one. That is
    // the case when the token issued in its place is still unused.
    let unusedSuccessor: { id: string } | null = null;
    if (existingToken.isRevoked && existingToken.updatedAt && !withinGrace && new Date() <= existingToken.expiresAt) {
      const rotatedAt = new Date(existingToken.updatedAt).getTime();
      unusedSuccessor = await prisma.refreshToken.findFirst({
        where: {
          familyId: existingToken.familyId,
          isRevoked: false,
          createdAt: { gte: new Date(rotatedAt - 5000), lte: new Date(rotatedAt + 5000) },
        },
        select: { id: true },
      });
    }

    // Check if revoked -> REUSE DETECTED!
    if (existingToken.isRevoked && !withinGrace && !unusedSuccessor) {
      logger.auth.error(
        `🚨 [SECURITY LOG] Refresh token reuse detected! UserId: ${existingToken.userId}, FamilyId: ${existingToken.familyId}`
      );
      // Revoke the entire token family to protect user
      await this.refreshTokenRepo.revokeFamily(existingToken.familyId);
      throw new SecurityError('Refresh token reuse detected. All sessions in this family have been revoked.');
    }

    // Check expiration
    if (new Date() > existingToken.expiresAt) {
      logger.auth.warn(`[Refresh Token] Token expired for userId: ${existingToken.userId}`);
      await this.refreshTokenRepo.revokeToken(existingToken.id);
      throw new UnauthorizedError('Refresh token has expired');
    }

    const newRawRefreshToken = this.tokenService.generateRefreshToken();
    const newTokenHash = this.tokenService.hashRefreshToken(newRawRefreshToken);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    // Atomic rotation in transaction
    await prisma.$transaction(async (tx) => {
      // Revoke old token (already revoked when inside the grace window)
      if (!existingToken.isRevoked) {
        await tx.refreshToken.update({
          where: { id: existingToken.id },
          data: { isRevoked: true },
        });
      }

      // Lost-response recovery: retire the token the browser never got, and
      // re-stamp the old one so a second lost response is also recoverable.
      if (unusedSuccessor) {
        await tx.refreshToken.update({ where: { id: unusedSuccessor.id }, data: { isRevoked: true } });
        await tx.refreshToken.update({ where: { id: existingToken.id }, data: { isRevoked: true } });
      }

      // Create new token in same family
      await tx.refreshToken.create({
        data: {
          userId: existingToken.userId,
          tokenHash: newTokenHash,
          familyId: existingToken.familyId,
          expiresAt,
        },
      });
    });

    logger.auth.info(`[Refresh Token] Successfully rotated token for userId: ${existingToken.userId}`);

    return {
      userId: existingToken.userId,
      newRawRefreshToken,
      expiresAt,
      familyId: existingToken.familyId,
    };
  }

  async revokeRefreshToken(rawRefreshToken: string): Promise<void> {
    if (!rawRefreshToken) return;
    const tokenHash = this.tokenService.hashRefreshToken(rawRefreshToken);
    const existingToken = await this.refreshTokenRepo.findByTokenHash(tokenHash);

    if (existingToken) {
      await this.refreshTokenRepo.revokeFamily(existingToken.familyId);
      logger.auth.info(`[Refresh Token] Revoked refresh token for userId: ${existingToken.userId}`);
    }
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await this.refreshTokenRepo.revokeAllForUser(userId);
    logger.auth.info(`[Refresh Token] Revoked all tokens for userId: ${userId}`);
  }

  /**
   * Read-only lookup of the userId behind a raw refresh token, without
   * rotating or revoking it. Used to authenticate full-page navigations
   * (like initiating "Connect GitHub") that can't carry the in-memory
   * Bearer access token but do send the HTTP-only refresh cookie.
   */
  async resolveUserIdFromRefreshCookie(rawRefreshToken: string | undefined): Promise<string | null> {
    if (!rawRefreshToken) return null;

    const tokenHash = this.tokenService.hashRefreshToken(rawRefreshToken);
    const existingToken = await this.refreshTokenRepo.findByTokenHash(tokenHash);

    if (!existingToken || existingToken.isRevoked || new Date() > existingToken.expiresAt) {
      return null;
    }

    return existingToken.userId;
  }
}

export default RefreshTokenService;
