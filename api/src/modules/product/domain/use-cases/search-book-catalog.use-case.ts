import { BookCatalogProviderInterface } from "../contracts/book-catalog.provider";

export class SearchBookCatalogUseCase {
    constructor(
        private readonly catalogProvider: BookCatalogProviderInterface,
    ) {}

    async execute(query: string) {
        const normalized = query?.trim();

        if (!normalized) {
            return [];
        }

        return this.catalogProvider.search(normalized);
    }
}
