import { TransactionContextInterface } from "@infrastructure/database/contracts/transaction-context.interface";
import { ULID } from "@shared/domain/value-objects/ulid.vo";
import { ReadingProgress } from "../models/reading-progress.entity";

export interface ReadingProgressRepositoryInterface {
    listByUserId(userId: ULID, context?: TransactionContextInterface): Promise<ReadingProgress[]>;
    findByUserAndProduct(userId: ULID, productId: ULID, context?: TransactionContextInterface): Promise<ReadingProgress | null>;
    save(progress: ReadingProgress, context?: TransactionContextInterface): Promise<ReadingProgress>;
}
