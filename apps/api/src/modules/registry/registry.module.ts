import { Module } from '@nestjs/common';
import { RegistryController } from './registry.controller';
import { loadRegistryItems, REGISTRY_ITEMS } from './registry.items';
import { RegistryRepository } from './registry.repository';

@Module({
  controllers: [RegistryController],
  providers: [{ provide: REGISTRY_ITEMS, useFactory: loadRegistryItems }, RegistryRepository],
  exports: [RegistryRepository],
})
export class RegistryModule {}
