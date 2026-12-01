import { Module } from '@nestjs/common';
import { AuthModule } from '@modules/auth/auth.module';
import { ProductModule } from '@modules/product/product.module';
import { DatabaseModule } from '@infrastructure/database/typeorm/typeorm.module';
import { OrderModule } from '@modules/order/order.module';
import { PaymentModule } from '@modules/payment/payment.module';
import { PurchaseModule } from '@modules/purchase/purchase.module';
import { ReadingProgressModule } from '@modules/reading-progress/reading-progress.module';
import { IdempotencyModule } from '@infrastructure/idempotency/idempotency.module';
import { EnvSchema } from '@config/env.schema';
import { SeedFeaturedBooksUseCase } from '@modules/product/domain/use-cases/seed-featured-books.use-case';
import { FeaturedBooksSeeder } from '@modules/product/infrastructure/featured-books.seeder';
import { StorageModule } from '@infrastructure/storage/storage.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    OrderModule,
    PaymentModule,
    ProductModule,
    PurchaseModule,
    ReadingProgressModule,
    IdempotencyModule,
    StorageModule,
  ],
  providers: [
    {
      provide: FeaturedBooksSeeder,
      useFactory: (seedFeaturedBooksUseCase: SeedFeaturedBooksUseCase) => {
        const raw = EnvSchema.AUTO_SEED_BOOKS?.trim().toLowerCase();

        return new FeaturedBooksSeeder(seedFeaturedBooksUseCase, {
          // sem configuração: liga em desenvolvimento e desliga em produção
          enabled: raw ? raw === 'true' : EnvSchema.NODE_ENV !== 'production',
          count: Number(EnvSchema.AUTO_SEED_COUNT) || 12,
        });
      },
      inject: [SeedFeaturedBooksUseCase],
    },
  ],
})
export class AppModule {}
