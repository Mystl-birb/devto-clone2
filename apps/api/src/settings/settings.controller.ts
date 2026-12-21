import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request } from 'express';
import { Prisma, type User } from '@prisma/client';
import { contract, type Settings } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';

// Our own page addresses: a user called "settings" would have a profile nobody can open
const RESERVED = new Set([
  'admin', 'api', 'curated', 'dashboard', 'discover', 'following', 'latest', 'latest_less_filtered', 'login',
  'new', 'notifications', 'readinglist', 'search', 'settings', 'signout_confirm', 'top', 'tags'
]);

// Only real http(s) addresses: a "javascript:..." link on your profile would run code for whoever clicks it (XSS)
function isWebUrl(text: string) {
  try {
    const url = new URL(text);
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.');
  } catch {
    return false; // not a URL at all
  }
}

// something@something.something, no spaces. Only checks the shape, not that the mailbox exists.
const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

// database row -> what the website may see (never the whole row: it has googleId, role, banned...)
const toSettings = (user: User): Settings => ({
  name: user.name,
  username: user.username,
  email: user.email,
  avatarUrl: user.avatarUrl,
  displayEmail: user.displayEmail,
  websiteUrl: user.websiteUrl ?? '',
  location: user.location ?? '',
  bio: user.bio ?? '',
});

@Controller()
export class SettingsController {
  constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  @TsRestHandler(contract.settings)
  handler(@Req() req: Request) {
    const me = () => this.auth.userFromToken(req.cookies[AUTH_COOKIE]);

    return tsRestHandler(contract.settings, {
      get: async () => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to see your settings' } };
        return { status: 200, body: toSettings(user) };
      },

      update: async ({ body }) => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to change your settings' } };

        const name = body.name.trim();
        const username = body.username.trim().toLowerCase();
        const websiteUrl = body.websiteUrl.trim();
        const email = body.email.trim().toLowerCase();
        const emailChanged = email !== (user.email ?? '').toLowerCase();

        // collect every problem, so the user sees them all at once (Forem does this too)
        const errors: string[] = [];
        if (!name) errors.push("Name can't be blank");
        if (username !== user.username) errors.push(...(await this.usernameErrors(username)));
        if (emailChanged) errors.push(...(await this.emailErrors(email)));
        if (websiteUrl && !isWebUrl(websiteUrl)) errors.push('Website url is not a valid URL');
        if (errors.length) return { status: 422, body: { message: errors.join(', ') } };

        try {
          const saved = await this.prisma.user.update({
            where: { id: user.id }, // always the logged-in user, never an id from the request
            data: {
              name,
              username,
              email: emailChanged ? email : undefined, // undefined = leave it alone
              avatarUrl: body.avatarUrl, // undefined = Prisma leaves the column alone
              displayEmail: body.displayEmail,
              websiteUrl: websiteUrl || null,
              location: body.location.trim() || null,
              bio: body.bio.trim() || null,
            },
          });
          return { status: 200, body: toSettings(saved) };
        } catch (error) {
          // P2002 = a @unique column clashed: someone took the name between our check and the save
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
            const field = String(error.meta?.target).includes('email') ? 'Email' : 'Username'; // which column clashed
            return { status: 422, body: { message: `${field} has already been taken` } };
          }
          throw error;
        }
      },
    });
  }

  // Forem: 2 to 30 characters, only a-z 0-9 - _, not reserved, not taken
  private async usernameErrors(username: string) {
    if (username.length < 2) return ['Username is too short (minimum is 2 characters)'];
    if (!/^[0-9a-z\-_]+$/.test(username)) return ['Username is invalid'];
    if (RESERVED.has(username)) return ['Username is reserved'];
    const taken = await this.prisma.user.findUnique({ where: { username }, select: { id: true } });
    return taken ? ['Username has already been taken'] : [];
  }
    private async emailErrors(email: string) {
    if (!isEmail(email)) return ['Email is invalid'];
    const taken = await this.prisma.user.findUnique({ where: { email }, select: { id: true } });
    return taken ? ['Email has already been taken'] : [];
  }
}