import { ProductRepositoryInterface } from "@modules/product/domain/contracts/product.repository.interface";
import { PurchaseRepositoryInterface } from "../contracts/purchase.repository";
import { ULID } from "@shared/domain/value-objects/ulid.vo";

export interface ListPurchaseOutput {
    id: string;
    product: {
        id: string;
        title: string;
        description: string;
        contentUrl: string;
        imageUrl: string;
    };
}

export class ListPurchaseByUserUseCase {
    constructor(
        private readonly purchaseRepository: PurchaseRepositoryInterface,
        private readonly productRepository: ProductRepositoryInterface
    ) {}

    async execute(userId: string): Promise<ListPurchaseOutput[]> {
        const purchases = await this.purchaseRepository.listByUserId(
            ULID.from(userId)
        );

        return Promise.all(
            purchases.map(async (purchase) => {
                const product = await this.productRepository.findById(
                    purchase.productId
                );

                if (!product) {
                    throw new Error(`Product ${purchase.productId} not found`);
                }

                return {
                    id: purchase.id.toString(),
                    product: {
                        id: product.id.toString(),
                        title: product.title,
                        description: product.description,
                        contentUrl: product.contentUrl as string,
                        imageUrl: product.imageUrl as string,
                    },
                };
            })
        );
    }
}