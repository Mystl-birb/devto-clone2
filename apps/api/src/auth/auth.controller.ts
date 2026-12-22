import { Controller, Req, Res } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request, Response } from 'express';
import { contract } from '@devto/contract';
import { AUTH_COOKIE, AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private auth: AuthService) {}

  @TsRestHandler(contract.auth.me)
  me(@Req() req: Request) {
    return tsRestHandler(contract.auth.me, async () => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      return {
        status: 200,
        body: {
          user: user && {
            id: user.id,
            username: user.username,
            name: user.name,
            avatarUrl: user.avatarUrl,
            role: user.role,
          },
        },
      };
    });
  }

  // passthrough: true = we use res for the cookie, but still return the body normally
  @TsRestHandler(contract.auth.logout)
  logout(@Res({ passthrough: true }) res: Response) {
    return tsRestHandler(contract.auth.logout, async () => {
      res.clearCookie(AUTH_COOKIE);
      return { status: 200, body: { ok: true } };
    });
  }

  // Log in with just an email, no Google: for test accounts, also on the deployed site.
  @TsRestHandler(contract.auth.devLogin)
  devLogin(@Res({ passthrough: true }) res: Response) {
    return tsRestHandler(contract.auth.devLogin, async ({ body }) => {
      if (await this.auth.isProtected(body.email)) {
        return { status: 403, body: { message: 'This email belongs to a Google account. Log in with Google.' } };
      }
      const user = await this.auth.findOrCreateUser({
        email: body.email,
        name: body.email.split('@')[0],
        googleId: null,
        avatarUrl: null,
      });
      await this.auth.setLoginCookie(res, user);
      return { status: 200, body: { ok: true } };
    });
  }
}