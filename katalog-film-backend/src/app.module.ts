import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { FilmModule } from './film/film.module';
import { AuthModule } from './auth/auth.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [PrismaModule, FilmModule, AuthModule, AiModule],
})
export class AppModule {}