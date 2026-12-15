import { Controller } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import { contract } from '@devto/contract';

@Controller()
export class HealthController {
  // This method implements contract.health. ts-rest checks our answer matches it.
  @TsRestHandler(contract.health)
  handler() {
    return tsRestHandler(contract.health, {   // ok is boolean, time is a string - stated in the contract
      check: async () => ({ status: 200, body: { ok: true, time: new Date().toISOString() } }),
    });  
  }
}