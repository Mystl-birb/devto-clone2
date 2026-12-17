import { Module } from '@nestjs/common';
import { DevtoImportService } from './devto-import.service';

// Groups everything about importing from dev.to
@Module({
  providers: [DevtoImportService],
  exports: [DevtoImportService], // lets the manual "run once" command use it too
})
export class ImportModule {}