import { DomainException } from "@shared/domain/exceptions/domain.exception";

export class BookCatalogUnavailableException extends DomainException {
    constructor() {
        super('The external book catalog is unavailable right now.', 'BOOK_CATALOG_UNAVAILABLE');
    }
}
