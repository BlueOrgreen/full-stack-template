// biome-ignore lint/style/useFilenamingConvention: TypeORM 迁移文件名约定为 <timestamp>-<PascalCase>
import type { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateUsers1755300000001 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`users\` (
        \`id\` char(36) NOT NULL PRIMARY KEY,
        \`name\` varchar(100) NOT NULL,
        \`email\` varchar(200) NOT NULL UNIQUE,
        \`password_hash\` varchar(100) NOT NULL,
        \`role\` enum('user', 'admin') NOT NULL DEFAULT 'user',
        \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `users`')
  }
}
