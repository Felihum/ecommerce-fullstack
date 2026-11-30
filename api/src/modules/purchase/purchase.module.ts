import { Module } from "@nestjs/common";
import { getRepositoryToken, TypeOrmModule } from "@nestjs/typeorm";
import { PurchaseEntity, PurchaseTypeOrmRepository } from "./infrastructure/purchase.typeorm.repository";
import { DatabaseModule } from "@infrastructure/database/typeorm/typeorm.module";
import { Repository } from "typeorm";
import { ListPurchaseByUserUseCase } from "./domain/use-cases/list-purchase-by-user.use-case";
import { PurchaseRepositoryInterface } from "./domain/contracts/purchase.repository";
import { PurchaseController } from "./presentation/purchase.controller";
import { ProductRepositoryInterface } from "@modules/product/domain/contracts/product.repository.interface";
import { ProductTypeOrmRepository } from "@modules/product/infrastructure/product.typeorm.repository";
import { ProductModule } from "@modules/product/product.module";
import { AuthModule } from "@modules/auth/auth.module";

@Module({
    imports: [
        TypeOrmModule.forFeature([
            PurchaseEntity
        ]),
        ProductModule,
        AuthModule,
        DatabaseModule
    ],
    providers: [
        {
            provide: PurchaseTypeOrmRepository,
            useFactory: (
                repository: Repository<PurchaseEntity>
            ) => new PurchaseTypeOrmRepository(
                repository
            ),
            inject: [
                getRepositoryToken(PurchaseEntity)
            ]
        },
        {
            provide: ListPurchaseByUserUseCase,
            useFactory: (
                purchaseRepository: PurchaseRepositoryInterface,
                productRepository: ProductRepositoryInterface
            ) => new ListPurchaseByUserUseCase(
                purchaseRepository,
                productRepository
            ),
            inject: [
                PurchaseTypeOrmRepository,
                ProductTypeOrmRepository
            ]
        }
    ],
    controllers: [
        PurchaseController
    ],
    exports: [
        ListPurchaseByUserUseCase,
        PurchaseTypeOrmRepository
    ]
})
export class PurchaseModule {}