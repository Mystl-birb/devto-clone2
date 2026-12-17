import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { GoogleStrategy } from './google.strategy';
import { GoogleController } from './google.controller';
import { AuthController } from './auth.controller';

@Module({
  imports: [
    PassportModule,
    // registerAsync = wait until .env is loaded, THEN read the secret
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET,
        signOptions: { expiresIn: '7d' },
      }),
    }),
  ],
  controllers: [GoogleController, AuthController],
  providers: [AuthService, GoogleStrategy],
  exports: [AuthService], // other modules may now ask Nest for AuthService
})
export class AuthModule {}