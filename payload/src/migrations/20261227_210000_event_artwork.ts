import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE events ADD speaker_role text;`)
  await db.run(sql`ALTER TABLE events ADD artwork_url text;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE events DROP COLUMN speaker_role;`)
  await db.run(sql`ALTER TABLE events DROP COLUMN artwork_url;`)
}
