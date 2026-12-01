import { BookCatalogProviderInterface, ExternalBook } from "../contracts/book-catalog.provider";
import { ProductRepositoryInterface } from "../contracts/product.repository.interface";
import { Product } from "../models/product.entity";

const SUBJECTS = [
    'ficção', 'romance', 'fantasia', 'mistério', 'aventura', 'história',
    'biografia', 'ciência', 'filosofia', 'psicologia', 'poesia', 'negócios',
    'tecnologia', 'autoajuda',
];

// Preços de exemplo. O catálogo externo não informa preço de venda.
const SAMPLE_PRICES = [19.9, 24.9, 29.9, 34.9, 39.9, 49.9];

const PAGE_SIZE = 40;
const MAX_ROUNDS = 4;
const MAX_COUNT = 20;
const MIN_DESCRIPTION_LENGTH = 60;

export interface SeedFeaturedBooksInput {
    count: number,
    onlyIfEmpty?: boolean,
}

function pick<T>(items: T[]): T {
    return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
    const copy = [...items];

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

export class SeedFeaturedBooksUseCase {
    constructor(
        private readonly productRepository: ProductRepositoryInterface,
        private readonly catalogProvider: BookCatalogProviderInterface,
    ) {}

    async execute(input: SeedFeaturedBooksInput) {
        const count = Math.min(Math.max(Math.floor(Number(input.count)) || 0, 0), MAX_COUNT);

        if (count === 0) {
            return [];
        }

        if (input.onlyIfEmpty) {
            const existing = await this.productRepository.list();

            if (existing.length > 0) {
                return [];
            }
        }

        const imported: ReturnType<Product['toDict']>[] = [];

        for (let round = 0; round < MAX_ROUNDS && imported.length < count; round++) {
            let candidates: ExternalBook[];

            try {
                candidates = await this.catalogProvider.search(
                    `subject:${pick(SUBJECTS)}`,
                    {
                        limit: PAGE_SIZE,
                        startIndex: Math.floor(Math.random() * 120),
                        language: 'pt',
                    },
                );
            } catch (error) {
                // se já conseguimos alguns livros, devolve o que deu
                if (imported.length > 0) break;
                throw error;
            }

            for (const book of shuffle(candidates)) {
                if (imported.length >= count) break;

                // só livros "bonitos" para a vitrine: com capa, autor e sinopse
                if (!book.coverUrl || !book.author) continue;
                if (book.description.length < MIN_DESCRIPTION_LENGTH) continue;

                const alreadyImported = await this.productRepository.findByExternalId(book.externalId);

                if (alreadyImported) continue;

                const product = new Product(
                    book.title,
                    book.description,
                    pick(SAMPLE_PRICES),
                    undefined,
                    book.coverUrl,
                    undefined,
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

                imported.push(persisted.toDict());
            }
        }

        return imported;
    }
}
