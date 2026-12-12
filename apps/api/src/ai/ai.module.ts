import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AssistantService } from './assistant.service';
import { AiToolsService } from './ai-tools.service';
import { ChildrenModule } from '../children/children.module';

@Module({ imports: [ChildrenModule], controllers: [AiController], providers: [AiService, AssistantService, AiToolsService], exports: [AiService, AssistantService, AiToolsService] })
export class AiModule {}
