import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';
import type { User } from '@prisma/client';
import { AuthService } from './auth.service';

// These two routes are redirects, not JSON, so they're not in the contract.
@Controller('api/auth/google')
export class GoogleController {
  constructor(private auth: AuthService) {}

  // Step 1: the guard sends the browser to Google's login page
  @Get()
  @UseGuards(AuthGuard('google'))
  start() {}

  // Step 2: Google sends the browser back here; the guard runs GoogleStrategy.validate()
  @Get('callback')
  @UseGuards(AuthGuard('google'))
  async callback(@Req() req: Request, @Res() res: Response) {
    await this.auth.setLoginCookie(res, req.user as User);
    res.redirect(process.env.WEB_URL!); // back to the website, now logged in
  }
}