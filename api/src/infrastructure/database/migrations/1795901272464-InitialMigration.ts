import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1795901272464 implements MigrationInterface {
    name = 'InitialMigration1795901272464'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ALTER COLUMN "contentUrl" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ALTER COLUMN "contentUrl" SET NOT NULL`);
    }

}
