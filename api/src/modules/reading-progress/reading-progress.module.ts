import { Module } from "@nestjs/common";
import { getRepositoryToken, TypeOrmModule } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AuthModule } from "@modules/auth/auth.module";
import { PurchaseModule } from "@modules/purchase/purchase.module";
import { PurchaseRepositoryInterface } from "@modules/purchase/domain/contracts/purchase.repository";
import { PurchaseTypeOrmRepository } from "@modules/purchase/infrastructure/purchase.typeorm.repository";
import { ReadingProgressRepositoryInterface } from "./domain/contracts/reading-progress.repository";
import { GetReadingProgressUseCase } from "./domain/use-cases/get-reading-progress.use-case";
import { ListReadingProgressUseCase } from "./domain/use-cases/list-reading-progress.use-case";
import { SaveReadingProgressUseCase } from "./domain/use-cases/save-reading-progress.use-case";
import {
    ReadingProgressEntity,
    ReadingProgressTypeOrmRepository,
} from "./infrastructure/reading-progress.typeorm.repository";
import { ReadingProgressController } from "./presentation/reading-progress.controller";

@Module({
    imports: [
        TypeOrmModule.forFeature([ReadingProgressEntity]),
        AuthModule,
        PurchaseModule,
    ],
    controllers: [ReadingProgressController],
    providers: [
        {
            provide: ReadingProgressTypeOrmRepository,
            useFactory: (
                repository: Repository<ReadingProgressEntity>,
            ) => new ReadingProgressTypeOrmRepository(repository),
            inject: [getRepositoryToken(ReadingProgressEntity)],
        },
        {
            provide: ListReadingProgressUseCase,
            useFactory: (
                repository: ReadingProgressRepositoryInterface,
            ) => new ListReadingProgressUseCase(repository),
            inject: [ReadingProgressTypeOrmRepository],
        },
        {
            provide: GetReadingProgressUseCase,
            useFactory: (
                repository: ReadingProgressRepositoryInterface,
            ) => new GetReadingProgressUseCase(repository),
            inject: [ReadingProgressTypeOrmRepository],
        },
        {
            provide: SaveReadingProgressUseCase,
            useFactory: (
                repository: ReadingProgressRepositoryInterface,
                purchaseRepository: PurchaseRepositoryInterface,
            ) => new SaveReadingProgressUseCase(repository, purchaseRepository),
            inject: [ReadingProgressTypeOrmRepository, PurchaseTypeOrmRepository],
        },
    ],
})
export class ReadingProgressModule {}
