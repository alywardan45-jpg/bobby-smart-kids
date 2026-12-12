import { Module } from '@nestjs/common';
import { QuizzesController } from './quizzes.controller';
import { QuizzesService } from './quizzes.service';
import { ChildrenModule } from '../children/children.module';

@Module({ imports: [ChildrenModule], controllers: [QuizzesController], providers: [QuizzesService], exports: [QuizzesService] })
export class QuizzesModule {}
