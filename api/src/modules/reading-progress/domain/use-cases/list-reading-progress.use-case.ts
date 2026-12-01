import { ULID } from "@shared/domain/value-objects/ulid.vo";
import { ReadingProgressRepositoryInterface } from "../contracts/reading-progress.repository";

export class ListReadingProgressUseCase {
    constructor(
        private readonly readingProgressRepository: ReadingProgressRepositoryInterface,
    ) {}

    async execute(userId: string) {
        const items = await this.readingProgressRepository.listByUserId(ULID.from(userId))

        return items.map((item) => item.toDict())
    }
}
