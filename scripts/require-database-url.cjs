if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is required. No migration was run.');
  process.exit(1);
}
if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PRODUCTION_MIGRATIONS !== 'true') {
  console.error('Production migration blocked. Set ALLOW_PRODUCTION_MIGRATIONS=true only in an approved deployment workflow.');
  process.exit(1);
}
