import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';
import type { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export const AUTH_COOKIE = 'token';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  // Called after Google tells us who the person is.
  // First login -> create the user. Next logins -> find the same user.

    async findOrCreateUser(profile: { email: string; name: string; googleId: string | null; avatarUrl: string | null }) {
    // Google's id never changes, but the email can (settings page): so look for the id first
    if (profile.googleId) {
      const known = await this.prisma.user.findUnique({ where: { googleId: profile.googleId } });
      if (known) return known;
    }

    const existing = await this.prisma.user.findUnique({ where: { email: profile.email } });
    // This email is on an account that belongs to a DIFFERENT Google user: don't log them into it
    const someoneElses = !!existing?.googleId && !!profile.googleId;

    if (existing && !someoneElses) {
      // Same email logged in before (maybe via dev-login): remember their Google id now
      if (profile.googleId) {
        return this.prisma.user.update({ where: { id: existing.id }, data: { googleId: profile.googleId } });
      }
      return existing;
    }

    return this.prisma.user.create({
      data: {
        email: someoneElses ? null : profile.email, // already used by the other account
        name: profile.name,
        googleId: profile.googleId,
        avatarUrl: profile.avatarUrl,
        username: await this.makeUsername(profile.email),
      },
    });
  }

  // dev-login is open on the deployed site, so it must never log into a real person's account:
  // one that has Google login, or an admin. Test accounts (made by dev-login itself) are fine.
  async isProtected(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email }, select: { googleId: true, role: true } });
    return !!user && (!!user.googleId || user.role === 'ADMIN');
  }

  
  private async makeUsername(email: string) {
    const base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
    let username = base;
    let n = 2;
    while (await this.prisma.user.findUnique({ where: { username } })) {
      username = `${base}${n++}`;
    }
    return username;
  }

  // Put a signed token with the user's id into an httpOnly cookie.
  async setLoginCookie(res: Response, user: User) {
    const token = await this.jwt.signAsync({ sub: user.id });
    res.cookie(AUTH_COOKIE, token, {
      httpOnly: true, // JavaScript in the page can't read it
      sameSite: 'lax', // not sent on most requests from other sites
      secure: process.env.NODE_ENV === 'production', // HTTPS only when deployed
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days, in milliseconds
    });
  }

  // Read the cookie, check the signature, load the user (or null)
  async userFromToken(token: string | undefined) {
    if (!token) return null;
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(token);
      return await this.prisma.user.findUnique({ where: { id: payload.sub } });
    } catch {
      return null; // fake, edited or expired token
    }
  }
}