import { DomainException } from "@shared/domain/exceptions/domain.exception";

export class BookNotFoundInCatalogException extends DomainException {
    constructor() {
        super('This book was not found in the external catalog.', 'BOOK_NOT_FOUND_IN_CATALOG');
    }
}
