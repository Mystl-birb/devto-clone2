import { Controller, Get } from '@nestjs/common';

// A controller handles HTTP requests. @Controller('api') = every route here starts with /api
@Controller('api')
export class HealthController {
  // @Get('health') = this method answers GET /api/health
  @Get('health')
  check() {
    return { ok: false }; // Nest turns this object into JSON automatically
  }
}