import { IncorrectCredentialsException } from '@modules/auth/domain/exceptions/incorrect-credentials.exception';
import { UserAlreadyExistsException } from '@modules/auth/domain/exceptions/user-already-exists.exception';
import { BookAlreadyImportedException } from '@modules/product/domain/exception/book-already-imported.exception';
import { BookCatalogUnavailableException } from '@modules/product/domain/exception/book-catalog-unavailable.exception';
import { BookNotFoundInCatalogException } from '@modules/product/domain/exception/book-not-found-in-catalog.exception';
import { InvalidProductPriceException } from '@modules/product/domain/exception/invalid-product-price.exception';
import { ProductNotFoundException } from '@modules/product/domain/exception/product-not-found.exception';
import { BookNotPurchasedException } from '@modules/reading-progress/domain/exceptions/book-not-purchased.exception';
import { InvalidReadingProgressException } from '@modules/reading-progress/domain/exceptions/invalid-reading-progress.exception';
import { HttpStatus, UnauthorizedException } from '@nestjs/common';

export const applicationExceptionMap = new Map<Function, HttpStatus>([
    [IncorrectCredentialsException, HttpStatus.UNAUTHORIZED],
    [UserAlreadyExistsException, HttpStatus.BAD_REQUEST],
    [UnauthorizedException, HttpStatus.UNAUTHORIZED],
    [ProductNotFoundException, HttpStatus.NOT_FOUND],
    [BookNotFoundInCatalogException, HttpStatus.NOT_FOUND],
    [BookAlreadyImportedException, HttpStatus.CONFLICT],
    [InvalidProductPriceException, HttpStatus.BAD_REQUEST],
    [BookCatalogUnavailableException, HttpStatus.BAD_GATEWAY],
    [BookNotPurchasedException, HttpStatus.FORBIDDEN],
    [InvalidReadingProgressException, HttpStatus.BAD_REQUEST],
]);