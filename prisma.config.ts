import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // This local placeholder permits client generation; migration scripts separately require DATABASE_URL.
  datasource: { url: process.env.DATABASE_URL ?? 'postgresql://local:local@127.0.0.1:54329/nameless_dev?schema=public' },
});
