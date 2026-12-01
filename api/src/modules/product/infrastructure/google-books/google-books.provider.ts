import {
    BookCatalogProviderInterface,
    BookSearchOptions,
    ExternalBook,
} from '@modules/product/domain/contracts/book-catalog.provider';
import { BookCatalogUnavailableException } from '@modules/product/domain/exception/book-catalog-unavailable.exception';

const BASE_URL = 'https://www.googleapis.com/books/v1';
const REQUEST_TIMEOUT_MS = 8000;

interface GoogleBooksVolume {
    id: string;
    volumeInfo?: {
        title?: string;
        subtitle?: string;
        authors?: string[];
        publisher?: string;
        publishedDate?: string;
        description?: string;
        pageCount?: number;
        language?: string;
        industryIdentifiers?: { type: string; identifier: string }[];
        imageLinks?: Record<string, string>;
    };
}

export class GoogleBooksProvider implements BookCatalogProviderInterface {
    constructor(private readonly apiKey?: string) {}

    async search(query: string, options: BookSearchOptions = {}): Promise<ExternalBook[]> {
        const params = new URLSearchParams({
            q: query,
            maxResults: String(Math.min(options.limit ?? 20, 40)),
            printType: 'books',
        });

        if (options.startIndex) {
            params.set('startIndex', String(options.startIndex));
        }

        if (options.language) {
            params.set('langRestrict', options.language);
        }

        const data = await this.request<{ items?: GoogleBooksVolume[] }>(
            `/volumes?${params.toString()}`,
        );

        return (data?.items ?? []).map((volume) => this.toExternalBook(volume));
    }

    async findById(externalId: string): Promise<ExternalBook | null> {
        const volume = await this.request<GoogleBooksVolume>(
            `/volumes/${encodeURIComponent(externalId)}`,
            true,
        );

        return volume ? this.toExternalBook(volume) : null;
    }

    private async request<T>(path: string, nullOn404 = false): Promise<T | null> {
        const url = new URL(BASE_URL + path);

        if (this.apiKey) {
            url.searchParams.set('key', this.apiKey);
        }

        let response: Response;

        try {
            response = await fetch(url, {
                signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            });
        } catch {
            throw new BookCatalogUnavailableException();
        }

        if (response.status === 404 && nullOn404) {
            return null;
        }

        if (!response.ok) {
            throw new BookCatalogUnavailableException();
        }

        return (await response.json()) as T;
    }

    private toExternalBook(volume: GoogleBooksVolume): ExternalBook {
        const info = volume.volumeInfo ?? {};
        const title = [info.title, info.subtitle].filter(Boolean).join(': ');

        const isbn =
            info.industryIdentifiers?.find((i) => i.type === 'ISBN_13')?.identifier ??
            info.industryIdentifiers?.find((i) => i.type === 'ISBN_10')?.identifier ??
            null;

        const cover =
            info.imageLinks?.extraLarge ??
            info.imageLinks?.large ??
            info.imageLinks?.medium ??
            info.imageLinks?.thumbnail ??
            null;

        return {
            externalId: volume.id,
            title: (title || 'Sem título').slice(0, 300),
            author: info.authors?.join(', ').slice(0, 300) ?? null,
            publisher: info.publisher?.slice(0, 200) ?? null,
            description: this.stripHtml(info.description) || 'Descrição indisponível.',
            isbn,
            // a API devolve http:// — navegadores bloqueiam como mixed content
            coverUrl: cover ? this.normalizeCover(cover) : null,
            publishedDate: info.publishedDate ?? null,
            pageCount: info.pageCount ?? null,
            language: info.language ?? null,
        };
    }

    private normalizeCover(url: string): string {
        return url
            .replace(/^http:\/\//, 'https://')
            .replace('&edge=curl', '')
            // zoom=1 é a miniatura; zoom=2 devolve uma imagem maior
            .replace('zoom=1', 'zoom=2');
    }

    private stripHtml(value?: string): string {
        return (value ?? '')
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<[^>]*>/g, '')
            .replace(/&amp;/g, '&')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .trim();
    }
}
