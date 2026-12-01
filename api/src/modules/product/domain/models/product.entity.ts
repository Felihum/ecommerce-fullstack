import { Discount } from "@shared/domain/value-objects/discount.vo";
import { ULID } from "@shared/domain/value-objects/ulid.vo";

export interface ProductMetadata {
    author?: string | null
    publisher?: string | null
    isbn?: string | null
    externalId?: string | null
    publishedDate?: string | null
    pageCount?: number | null
    language?: string | null
}

export class Product{
    public readonly id: ULID
    public title: string
    public description: string
    public price: number
    public contentUrl: string | null
    public discount: Discount
    public imageUrl: string | null
    public createdAt: Date
    public updatedAt: Date
    public author: string | null
    public publisher: string | null
    public isbn: string | null
    public externalId: string | null
    public publishedDate: string | null
    public pageCount: number | null
    public language: string | null

    constructor(
        title: string,
        description: string,
        price: number,
        contentUrl?: string,
        imageUrl?: string,
        discount?: number,
        id?: ULID,
        createdAt?: Date,
        updatedAt?: Date,
        metadata?: ProductMetadata,
    ){
        this.id = id ?? ULID.create()
        this.title = title
        this.description = description
        this.contentUrl = contentUrl ?? null
        this.price = price
        this.imageUrl = imageUrl ?? null
        this.discount = Discount.create(discount ?? 0)
        this.createdAt = createdAt ?? new Date()
        this.updatedAt = updatedAt ?? new Date()
        this.author = metadata?.author ?? null
        this.publisher = metadata?.publisher ?? null
        this.isbn = metadata?.isbn ?? null
        this.externalId = metadata?.externalId ?? null
        this.publishedDate = metadata?.publishedDate ?? null
        this.pageCount = metadata?.pageCount ?? null
        this.language = metadata?.language ?? null
    }

    toDict(){
        return {
            id: this.id.toString(),
            title: this.title,
            description: this.description,
            price: this.price,
            discount: this.discount.getValue(),
            imageUrl: this.imageUrl,
            author: this.author,
            publisher: this.publisher,
            isbn: this.isbn,
            publishedDate: this.publishedDate,
            pageCount: this.pageCount,
            language: this.language,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
        }
    }
}