import { DomainException } from "@shared/domain/exceptions/domain.exception";

export class BookAlreadyImportedException extends DomainException {
    constructor() {
        super('This book has already been imported.', 'BOOK_ALREADY_IMPORTED');
    }
}
