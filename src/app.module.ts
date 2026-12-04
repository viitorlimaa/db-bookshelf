import { Module } from '@nestjs/common';
import { GenresModule } from './module/genres/genres.module';
import { BooksModule } from './module/books/books.module';
import { HealthModule } from './module/health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    GenresModule,
    PrismaModule,
    BooksModule,
    HealthModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
