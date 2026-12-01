import { BookCatalogProviderInterface } from "../contracts/book-catalog.provider";
import { ProductRepositoryInterface } from "../contracts/product.repository.interface";
import { BookAlreadyImportedException } from "../exception/book-already-imported.exception";
import { BookNotFoundInCatalogException } from "../exception/book-not-found-in-catalog.exception";
import { InvalidProductPriceException } from "../exception/invalid-product-price.exception";
import { Product } from "../models/product.entity";

export interface ImportBookInput {
    externalId: string,
    price: number,
    discount?: number,
}

export class ImportBookUseCase {
    constructor(
        private readonly productRepository: ProductRepositoryInterface,
        private readonly catalogProvider: BookCatalogProviderInterface,
    ) {}

    async execute(input: ImportBookInput) {
        const price = Number(input.price);

        if (!Number.isFinite(price) || price <= 0) {
            throw new InvalidProductPriceException();
        }

        const alreadyImported = await this.productRepository.findByExternalId(input.externalId);

        if (alreadyImported) {
            throw new BookAlreadyImportedException();
        }

        const book = await this.catalogProvider.findById(input.externalId);

        if (!book) {
            throw new BookNotFoundInCatalogException();
        }

        const product = new Product(
            book.title,
            book.description,
            price,
            undefined,
            book.coverUrl ?? undefined,
            input.discount,
            undefined,
            undefined,
            undefined,
            {
                author: book.author,
                publisher: book.publisher,
                isbn: book.isbn,
                externalId: book.externalId,
                publishedDate: book.publishedDate,
                pageCount: book.pageCount,
                language: book.language,
            },
        );

        const persisted = await this.productRepository.insert(product);

        return persisted.toDict();
    }
}
