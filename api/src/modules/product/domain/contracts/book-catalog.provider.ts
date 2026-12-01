export interface ExternalBook {
    externalId: string
    title: string
    author: string | null
    publisher: string | null
    description: string
    isbn: string | null
    coverUrl: string | null
    publishedDate: string | null
    pageCount: number | null
    language: string | null
}

export interface BookSearchOptions {
    limit?: number
    startIndex?: number
    language?: string
}

export interface BookCatalogProviderInterface {
    search(query: string, options?: BookSearchOptions): Promise<ExternalBook[]>
    findById(externalId: string): Promise<ExternalBook | null>
}
