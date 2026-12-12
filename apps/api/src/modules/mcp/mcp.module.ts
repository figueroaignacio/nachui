import { Module } from '@nestjs/common';
import { RegistryModule } from '../registry/registry.module';
import { ThemesModule } from '../themes/themes.module';
import { McpController } from './mcp.controller';
import { McpSources } from './mcp.sources';

@Module({
  imports: [RegistryModule, ThemesModule],
  controllers: [McpController],
  providers: [McpSources],
})
export class McpModule {}
