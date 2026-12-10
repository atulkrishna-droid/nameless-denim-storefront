import { parseEnvironment } from './config/env.js';
import { prisma } from './db/client.js';
import { createApp } from './app.js';

async function main() {
  const config = parseEnvironment();
  const app = createApp({ db: prisma, config });
  const host = config.nodeEnv === 'development' ? '0.0.0.0' : undefined;
  const server = host ? app.listen(config.port, host, onListening) : app.listen(config.port, onListening);
  function onListening() { console.info(JSON.stringify({ level: 'info', event: 'server_started', host: host ?? 'runtime-default', port: config.port, environment: config.nodeEnv })); }
  const shutdown = (signal: string) => {
    server.close(() => { void prisma.$disconnect().finally(() => { console.info(JSON.stringify({ level: 'info', event: 'server_stopped', signal })); process.exit(0); }); });
  };
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
}

main().catch(async (error: unknown) => {
  console.error(JSON.stringify({ level: 'error', event: 'server_start_failed', cause: error instanceof Error ? error.name : 'UnknownError' }));
  await prisma.$disconnect();
  process.exitCode = 1;
});
