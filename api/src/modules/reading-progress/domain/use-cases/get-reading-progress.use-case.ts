import { ULID } from "@shared/domain/value-objects/ulid.vo";
import { ReadingProgressRepositoryInterface } from "../contracts/reading-progress.repository";

export class GetReadingProgressUseCase {
    constructor(
        private readonly readingProgressRepository: ReadingProgressRepositoryInterface,
    ) {}

    async execute(userId: string, productId: string) {
        const progress = await this.readingProgressRepository.findByUserAndProduct(
            ULID.from(userId),
            ULID.from(productId),
        )

        // sem progresso salvo = livro ainda não aberto
        return progress
            ? progress.toDict()
            : { productId, location: null, percentage: 0, updatedAt: null }
    }
}
