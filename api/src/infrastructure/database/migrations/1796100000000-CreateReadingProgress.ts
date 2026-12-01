import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateReadingProgress1796100000000 implements MigrationInterface {
    name = 'CreateReadingProgress1796100000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "reading_progress" ("id" character(26) NOT NULL, "user_id" character(26) NOT NULL, "product_id" character(26) NOT NULL, "location" text NOT NULL, "percentage" double precision NOT NULL DEFAULT '0', "created_at" TIMESTAMP NOT NULL, "updated_at" TIMESTAMP NOT NULL, CONSTRAINT "UQ_reading_progress_user_product" UNIQUE ("user_id", "product_id"), CONSTRAINT "PK_reading_progress_id" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "reading_progress"`);
    }
}
