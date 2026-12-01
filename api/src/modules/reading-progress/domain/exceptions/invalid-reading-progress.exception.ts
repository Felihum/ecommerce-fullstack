import { DomainException } from "@shared/domain/exceptions/domain.exception";

export class InvalidReadingProgressException extends DomainException {
    constructor() {
        super(
            "Reading progress needs a location and a percentage between 0 and 100.",
            "INVALID_READING_PROGRESS",
        );
    }
}
