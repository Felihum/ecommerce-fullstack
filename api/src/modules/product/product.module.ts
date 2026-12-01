import { Module } from "@nestjs/common";
import { TypeOrmModule, getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateProductUseCase } from "./domain/use-cases/create-product.use-case";
import { ProductEntity, ProductTypeOrmRepository } from "./infrastructure/product.typeorm.repository";
import { ProductController } from "./presentation/product.controller";
import { ProductRepositoryInterface } from "./domain/contracts/product.repository.interface";
import { UpdateProductUseCase } from "./domain/use-cases/update-product.use-case";
import { ListProductsUseCase } from "./domain/use-cases/list-products.use-case";
import { SearchBookCatalogUseCase } from "./domain/use-cases/search-book-catalog.use-case";
import { SeedFeaturedBooksUseCase } from "./domain/use-cases/seed-featured-books.use-case";
import { ImportBookUseCase } from "./domain/use-cases/import-book.use-case";
import { BookCatalogProviderInterface } from "./domain/contracts/book-catalog.provider";
import { GoogleBooksProvider } from "./infrastructure/google-books/google-books.provider";
import { EnvSchema } from "@config/env.schema";
import { AuthModule } from "@modules/auth/auth.module";
import { StorageServiceInterface } from "@infrastructure/storage/contracts/storage.service";
import { S3StorageService } from "@infrastructure/storage/s3/s3.service";
import { StorageModule } from "@infrastructure/storage/storage.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductEntity,
    ]),
    AuthModule,
    StorageModule
  ],

  controllers: [
    ProductController,
  ],

  providers: [
    {
      provide: ProductTypeOrmRepository,
      useFactory: (
        repository: Repository<ProductEntity>,
      ) => new ProductTypeOrmRepository(
        repository,
      ),
      inject: [
        getRepositoryToken(ProductEntity),
      ],
    },
    {
      provide: GoogleBooksProvider,
      useFactory: () => new GoogleBooksProvider(
        EnvSchema.GOOGLE_BOOKS_API_KEY,
      ),
    },
    {
      provide: SearchBookCatalogUseCase,
      useFactory: (
        catalogProvider: BookCatalogProviderInterface,
      ) => new SearchBookCatalogUseCase(
        catalogProvider,
      ),
      inject: [
        GoogleBooksProvider,
      ],
    },
    {
      provide: ImportBookUseCase,
      useFactory: (
        productRepository: ProductRepositoryInterface,
        catalogProvider: BookCatalogProviderInterface,
      ) => new ImportBookUseCase(
        productRepository,
        catalogProvider,
      ),
      inject: [
        ProductTypeOrmRepository,
        GoogleBooksProvider,
      ],
    },
    {
      provide: SeedFeaturedBooksUseCase,
      useFactory: (
        productRepository: ProductRepositoryInterface,
        catalogProvider: BookCatalogProviderInterface,
      ) => new SeedFeaturedBooksUseCase(
        productRepository,
        catalogProvider,
      ),
      inject: [
        ProductTypeOrmRepository,
        GoogleBooksProvider,
      ],
    },
    {
      provide: ListProductsUseCase,
      useFactory: (
        productRepository: ProductRepositoryInterface,
      ) => new ListProductsUseCase(
        productRepository,
      ),
      inject: [
        ProductTypeOrmRepository,
      ],
    },
    {
      provide: CreateProductUseCase,
      useFactory: (
        productRepository: ProductRepositoryInterface,
        storageService: StorageServiceInterface
      ) => new CreateProductUseCase(
        productRepository,
        storageService
      ),
      inject: [
        ProductTypeOrmRepository,
        S3StorageService
      ],
    },
    {
      provide: UpdateProductUseCase,
      useFactory: (
        productRepository: ProductRepositoryInterface,
      ) => new UpdateProductUseCase(
        productRepository,
      ),
      inject: [
        ProductTypeOrmRepository,
      ],
    },
  ],

  exports: [
    ListProductsUseCase,
    SeedFeaturedBooksUseCase,
    CreateProductUseCase,
    UpdateProductUseCase,
    ProductTypeOrmRepository
  ],
})
export class ProductModule {}
