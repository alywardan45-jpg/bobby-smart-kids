import { Module } from '@nestjs/common';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';
import { ChildrenModule } from '../children/children.module';

@Module({ imports: [ChildrenModule], controllers: [GamesController], providers: [GamesService], exports: [GamesService] })
export class GamesModule {}
