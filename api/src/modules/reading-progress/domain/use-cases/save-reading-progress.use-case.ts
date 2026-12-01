import { PurchaseRepositoryInterface } from "@modules/purchase/domain/contracts/purchase.repository";
import { ULID } from "@shared/domain/value-objects/ulid.vo";
import { ReadingProgressRepositoryInterface } from "../contracts/reading-progress.repository";
import { BookNotPurchasedException } from "../exceptions/book-not-purchased.exception";
import { ReadingProgress } from "../models/reading-progress.entity";

export interface SaveReadingProgressInput {
    location: string,
    percentage: number,
}

export class SaveReadingProgressUseCase {
    constructor(
        private readonly readingProgressRepository: ReadingProgressRepositoryInterface,
        private readonly purchaseRepository: PurchaseRepositoryInterface,
    ) {}

    async execute(userId: string, productId: string, input: SaveReadingProgressInput) {
        const userUlid = ULID.from(userId)
        const productUlid = ULID.from(productId)

        // só quem comprou o livro pode registrar progresso nele
        const purchase = await this.purchaseRepository.findByUserAndProduct(userUlid, productUlid)

        if (!purchase) {
            throw new BookNotPurchasedException()
        }

        const percentage = Number(input.percentage)

        const existing = await this.readingProgressRepository.findByUserAndProduct(userUlid, productUlid)

        if (existing) {
            existing.update(input.location, percentage)
            const saved = await this.readingProgressRepository.save(existing)
            return saved.toDict()
        }

        const progress = new ReadingProgress(userUlid, productUlid, input.location, percentage)
        const saved = await this.readingProgressRepository.save(progress)

        return saved.toDict()
    }
}
