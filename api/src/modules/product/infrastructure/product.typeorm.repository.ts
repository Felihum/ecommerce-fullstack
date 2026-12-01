import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateDateColumn, Repository, UpdateDateColumn, Unique } from 'typeorm';
import { ProductRepositoryInterface } from '@modules/product/domain/contracts/product.repository.interface';
import { Product } from '@modules/product/domain/models/product.entity';
import { ULID } from '@shared/domain/value-objects/ulid.vo';
import { TransactionContextInterface } from '@infrastructure/database/contracts/transaction-context.interface';
import { Column, Entity, PrimaryColumn } from 'typeorm';
import { TypeOrmTransactionContext } from '@infrastructure/database/typeorm/typeorm-transaction-context';

@Entity('products')
@Unique('UQ_products_externalId', ['externalId'])
export class ProductEntity {
    @PrimaryColumn({
        type: 'varchar',
        length: 26,
    })
    id: string;

    @Column({
        type: 'varchar',
        length: 300,
    })
    title: string;

    @Column({
        type: 'text',
    })
    description: string;

    @Column({
        type: 'decimal',
        precision: 10,
        scale: 2,
    })
    price: string;

    @Column({
        type: 'decimal',
        precision: 5,
        scale: 2,
        default: 0,
    })
    discount: number;

    @Column({
        type: 'text',
        nullable: true
    })
    imageUrl: string | null;

    @Column({
        type: 'text',
        nullable: true
    })
    contentUrl: string | null;

    @Column({ type: 'varchar', length: 300, nullable: true })
    author: string | null;

    @Column({ type: 'varchar', length: 200, nullable: true })
    publisher: string | null;

    @Column({ type: 'varchar', length: 20, nullable: true })
    isbn: string | null;

    @Column({ type: 'varchar', length: 64, nullable: true })
    externalId: string | null;

    @Column({ type: 'varchar', length: 20, nullable: true })
    publishedDate: string | null;

    @Column({ type: 'int', nullable: true })
    pageCount: number | null;

    @Column({ type: 'varchar', length: 10, nullable: true })
    language: string | null;

    @CreateDateColumn({
        type: 'timestamp',
    })
    createdAt: Date;

    @UpdateDateColumn({
        type: 'timestamp',
    })
    updatedAt: Date;
}

@Injectable()
export class ProductTypeOrmRepository
    implements ProductRepositoryInterface {

    constructor(
        @InjectRepository(ProductEntity)
        private readonly repository: Repository<ProductEntity>,
    ) {}

    private getRepository(
        context?: TransactionContextInterface,
    ): Repository<ProductEntity> {
        if (!context) {
            return this.repository;
        }

        if (!(context instanceof TypeOrmTransactionContext)) {
            throw new Error(
                'Invalid transaction context for TypeORM repository.',
            );
        }

        return context.manager.getRepository(ProductEntity);
    }

    async list(
        context?: TransactionContextInterface,
    ): Promise<Product[]> {
        const repository = this.getRepository(context);

        const entities = await repository.find();

        return entities.map(entity => this.toDomain(entity));
    }

    async findById(
        productId: ULID,
        context?: TransactionContextInterface,
    ): Promise<Product | null> {
        const repository = this.getRepository(context);

        const entity = await repository.findOneBy({
            id: productId.toString(),
        });

        return entity ? this.toDomain(entity) : null;
    }

    async findByExternalId(
        externalId: string,
        context?: TransactionContextInterface,
    ): Promise<Product | null> {
        const repository = this.getRepository(context);

        const entity = await repository.findOneBy({ externalId });

        return entity ? this.toDomain(entity) : null;
    }

    async insert(
        product: Product,
        context?: TransactionContextInterface,
    ): Promise<Product> {
        const repository = this.getRepository(context);
        
        const persistenceObj = this.toPersistence(product)

        const entity = repository.create(persistenceObj);

        const savedEntity = await repository.save(entity);

        return this.toDomain(savedEntity);
    }

    async update(
        product: Product,
        context?: TransactionContextInterface,
    ): Promise<Product> {
        const repository = this.getRepository(context);

        product.updatedAt = new Date()

        const persistence = this.toPersistence(product);

        const result = await repository.update(
            { id: product.id.toString() },
            persistence,
        );

        if (!result.affected) {
            throw new Error('Product not found.');
        }

        const updatedEntity = await repository.findOneByOrFail({
            id: product.id.toString(),
        });

        return this.toDomain(updatedEntity);
    }

    async delete(
        productId: ULID,
        context?: TransactionContextInterface,
    ): Promise<void> {
        const repository = this.getRepository(context);

        await repository.delete({
            id: productId.toString(),
        });
    }

    private toDomain(entity: ProductEntity): Product {
        return new Product(
            entity.title,
            entity.description,
            Number(entity.price),
            entity.contentUrl ?? undefined,
            entity.imageUrl ?? undefined,
            Number(entity.discount),
            ULID.from(entity.id),
            entity.createdAt,
            entity.updatedAt,
            {
                author: entity.author,
                publisher: entity.publisher,
                isbn: entity.isbn,
                externalId: entity.externalId,
                publishedDate: entity.publishedDate,
                pageCount: entity.pageCount,
                language: entity.language,
            },
        );
    }

    private toPersistence(product: Product): Partial<ProductEntity> {
        return {
            id: product.id.toString(),
            title: product.title,
            description: product.description,
            price: product.price.toString(),
            contentUrl: product.contentUrl,
            discount: product.discount.getValue(),
            imageUrl: product.imageUrl,
            author: product.author,
            publisher: product.publisher,
            isbn: product.isbn,
            externalId: product.externalId,
            publishedDate: product.publishedDate,
            pageCount: product.pageCount,
            language: product.language,
            createdAt: product.createdAt,
            updatedAt: product.updatedAt,
        };
    }
}
