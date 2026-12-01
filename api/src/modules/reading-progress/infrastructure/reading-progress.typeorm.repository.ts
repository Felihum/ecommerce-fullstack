import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Column, Entity, PrimaryColumn, Repository, Unique } from 'typeorm';
import { TransactionContextInterface } from '@infrastructure/database/contracts/transaction-context.interface';
import { TypeOrmTransactionContext } from '@infrastructure/database/typeorm/typeorm-transaction-context';
import { ReadingProgressRepositoryInterface } from '@modules/reading-progress/domain/contracts/reading-progress.repository';
import { ReadingProgress } from '@modules/reading-progress/domain/models/reading-progress.entity';
import { ULID } from '@shared/domain/value-objects/ulid.vo';

@Entity('reading_progress')
@Unique('UQ_reading_progress_user_product', ['userId', 'productId'])
export class ReadingProgressEntity {
    @PrimaryColumn({ type: 'char', length: 26 })
    id: string;

    @Column({ name: 'user_id', type: 'char', length: 26 })
    userId: string;

    @Column({ name: 'product_id', type: 'char', length: 26 })
    productId: string;

    // posição dentro do EPUB (CFI do epub.js)
    @Column({ type: 'text' })
    location: string;

    @Column({ type: 'double precision', default: 0 })
    percentage: number;

    @Column({ name: 'created_at', type: 'timestamp' })
    createdAt: Date;

    @Column({ name: 'updated_at', type: 'timestamp' })
    updatedAt: Date;
}

@Injectable()
export class ReadingProgressTypeOrmRepository
    implements ReadingProgressRepositoryInterface {

    constructor(
        @InjectRepository(ReadingProgressEntity)
        private readonly repository: Repository<ReadingProgressEntity>,
    ) {}

    private getRepository(
        context?: TransactionContextInterface,
    ): Repository<ReadingProgressEntity> {
        if (!context) {
            return this.repository;
        }

        if (!(context instanceof TypeOrmTransactionContext)) {
            throw new Error('Invalid transaction context for TypeORM repository.');
        }

        return context.manager.getRepository(ReadingProgressEntity);
    }

    async listByUserId(
        userId: ULID,
        context?: TransactionContextInterface,
    ): Promise<ReadingProgress[]> {
        const entities = await this.getRepository(context).find({
            where: { userId: userId.toString() },
            order: { updatedAt: 'DESC' },
        });

        return entities.map((entity) => this.toDomain(entity));
    }

    async findByUserAndProduct(
        userId: ULID,
        productId: ULID,
        context?: TransactionContextInterface,
    ): Promise<ReadingProgress | null> {
        const entity = await this.getRepository(context).findOne({
            where: {
                userId: userId.toString(),
                productId: productId.toString(),
            },
        });

        return entity ? this.toDomain(entity) : null;
    }

    async save(
        progress: ReadingProgress,
        context?: TransactionContextInterface,
    ): Promise<ReadingProgress> {
        const saved = await this.getRepository(context).save(this.toSchema(progress));

        return this.toDomain(saved);
    }

    private toDomain(entity: ReadingProgressEntity): ReadingProgress {
        return new ReadingProgress(
            ULID.from(entity.userId),
            ULID.from(entity.productId),
            entity.location,
            Number(entity.percentage),
            ULID.from(entity.id),
            entity.createdAt,
            entity.updatedAt,
        );
    }

    private toSchema(progress: ReadingProgress): ReadingProgressEntity {
        const schema = new ReadingProgressEntity();

        schema.id = progress.id.toString();
        schema.userId = progress.userId.toString();
        schema.productId = progress.productId.toString();
        schema.location = progress.location;
        schema.percentage = progress.percentage;
        schema.createdAt = progress.createdAt;
        schema.updatedAt = progress.updatedAt;

        return schema;
    }
}
