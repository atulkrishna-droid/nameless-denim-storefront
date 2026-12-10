const { spawnSync } = require('node:child_process');
const { URL } = require('node:url');

const raw = process.env.DATABASE_URL_TEST;
if (!raw) {
  console.error('DATABASE_URL_TEST is required. Database tests were not run.');
  process.exit(1);
}
let url;
try { url = new URL(raw); } catch { console.error('DATABASE_URL_TEST is invalid.'); process.exit(1); }
const databaseName = url.pathname.replace(/^\//, '').split('?')[0];
if (!['127.0.0.1', 'localhost', '::1'].includes(url.hostname) || !databaseName.endsWith('_test')) {
  console.error('Refusing database tests: DATABASE_URL_TEST must target a local database whose name ends in _test.');
  process.exit(1);
}
const env = { ...process.env, DATABASE_URL: raw, NODE_ENV: 'test', LOG_LEVEL: 'silent' };
console.log(`Applying forward migrations to isolated local test database ${databaseName}.`);
const migration = spawnSync('./node_modules/.bin/prisma', ['migrate', 'deploy'], { stdio: 'inherit', env });
if (migration.status !== 0) process.exit(migration.status ?? 1);
const tests = spawnSync(process.execPath, ['--test', 'server/tests/database.integration.mjs'], { stdio: 'inherit', env });
process.exit(tests.status ?? 1);
