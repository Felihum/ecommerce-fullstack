import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBookMetadataToProducts1796000000000 implements MigrationInterface {
    name = 'AddBookMetadataToProducts1796000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ALTER COLUMN "title" TYPE character varying(300)`);
        await queryRunner.query(`ALTER TABLE "products" ADD "author" character varying(300)`);
        await queryRunner.query(`ALTER TABLE "products" ADD "publisher" character varying(200)`);
        await queryRunner.query(`ALTER TABLE "products" ADD "isbn" character varying(20)`);
        await queryRunner.query(`ALTER TABLE "products" ADD "externalId" character varying(64)`);
        await queryRunner.query(`ALTER TABLE "products" ADD "publishedDate" character varying(20)`);
        await queryRunner.query(`ALTER TABLE "products" ADD "pageCount" integer`);
        await queryRunner.query(`ALTER TABLE "products" ADD "language" character varying(10)`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "UQ_products_externalId" UNIQUE ("externalId")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "UQ_products_externalId"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "language"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "pageCount"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "publishedDate"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "externalId"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "isbn"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "publisher"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "author"`);
        await queryRunner.query(`ALTER TABLE "products" ALTER COLUMN "title" TYPE character varying(150)`);
    }
}
