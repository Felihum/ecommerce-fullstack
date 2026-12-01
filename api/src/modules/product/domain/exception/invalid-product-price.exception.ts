import { DomainException } from "@shared/domain/exceptions/domain.exception";

export class InvalidProductPriceException extends DomainException {
    constructor() {
        super('Price must be a number greater than zero.', 'INVALID_PRODUCT_PRICE');
    }
}
