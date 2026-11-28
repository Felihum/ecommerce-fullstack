import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1795895486869 implements MigrationInterface {
    name = 'InitialMigration1795895486869'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ALTER COLUMN "imageUrl" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ALTER COLUMN "imageUrl" SET NOT NULL`);
    }

}
