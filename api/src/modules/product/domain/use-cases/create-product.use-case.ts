import { StorageServiceInterface } from "@infrastructure/storage/contracts/storage.service";
import { ProductRepositoryInterface } from "../contracts/product.repository.interface";
import { Product } from "../models/product.entity";

export interface CreateProductInput{
    title: string,
    description: string,
    price: string,
}

export interface ProductFilesInput {
    imageBuffer: Buffer,
    imageMimeType: string,
    contentBuffer: Buffer,
    contentMimeType: string
}

export class CreateProductUseCase{
    constructor(
        private readonly productRepository: ProductRepositoryInterface,
        private readonly storageService: StorageServiceInterface
    ){}

    async execute(input: CreateProductInput, filesInput: ProductFilesInput){
        const product = new Product(
            input.title, 
            input.description, 
            Number(input.price), 
        )

        const storagePath = `products/${product.id}`
        const imagePath = storagePath + `/image`
        const contentPath = storagePath + `/content`

        product.imageUrl = await this.storageService.upload(imagePath, filesInput.imageBuffer, filesInput.imageMimeType)
        product.contentUrl = await this.storageService.upload(contentPath, filesInput.contentBuffer, filesInput.contentMimeType)

        const productPersisted = await this.productRepository.insert(product)

        return productPersisted.toDict()
    }
}