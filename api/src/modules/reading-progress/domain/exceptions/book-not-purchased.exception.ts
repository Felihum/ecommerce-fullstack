import { DomainException } from "@shared/domain/exceptions/domain.exception";

export class BookNotPurchasedException extends DomainException {
    constructor() {
        super("You have not purchased this book.", "BOOK_NOT_PURCHASED");
    }
}
