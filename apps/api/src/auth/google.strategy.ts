import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-google-oauth20';
import { AuthService } from './auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private auth: AuthService) {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL!,
      scope: ['email', 'profile'], // what we ask Google for
    });
  }

  // Passport calls this after Google sends the user back with their profile.
  // Whatever we return becomes req.user.
  async validate(_accessToken: string, _refreshToken: string, profile: Profile) {
    return this.auth.findOrCreateUser({
      email: profile.emails![0].value,
      name: profile.displayName,
      googleId: profile.id,
      avatarUrl: profile.photos?.[0]?.value ?? null,
    });
  }
}