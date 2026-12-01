import { ULID } from "@shared/domain/value-objects/ulid.vo";
import { InvalidReadingProgressException } from "../exceptions/invalid-reading-progress.exception";

const MAX_LOCATION_LENGTH = 2000;

export class ReadingProgress {
    public readonly id: ULID
    public readonly userId: ULID
    public readonly productId: ULID
    public location: string
    public percentage: number
    public createdAt: Date
    public updatedAt: Date

    constructor(
        userId: ULID,
        productId: ULID,
        location: string,
        percentage: number,
        id?: ULID,
        createdAt?: Date,
        updatedAt?: Date,
    ) {
        ReadingProgress.assertValid(location, percentage)

        this.id = id ?? ULID.create()
        this.userId = userId
        this.productId = productId
        this.location = location
        this.percentage = percentage
        this.createdAt = createdAt ?? new Date()
        this.updatedAt = updatedAt ?? new Date()
    }

    update(location: string, percentage: number) {
        ReadingProgress.assertValid(location, percentage)

        this.location = location
        this.percentage = percentage
        this.updatedAt = new Date()
    }

    private static assertValid(location: string, percentage: number) {
        if (
            typeof location !== "string" ||
            location.length === 0 ||
            location.length > MAX_LOCATION_LENGTH
        ) {
            throw new InvalidReadingProgressException()
        }

        if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
            throw new InvalidReadingProgressException()
        }
    }

    toDict() {
        return {
            productId: this.productId.toString(),
            location: this.location,
            percentage: this.percentage,
            updatedAt: this.updatedAt,
        }
    }
}
