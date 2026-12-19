import { env, assertProductionEnv } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { createApp } from './app.js';

async function start() {
  assertProductionEnv();
  const { mode } = await connectDatabase();
  if (mode === 'memory' && !env.isProd) {
    const { seedDevMemoryIfEmpty } = await import('./seeds/devStartupSeed.js');
    await seedDevMemoryIfEmpty();
  }
  const app = createApp();

  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(
      `MMCG India Solution API running on http://localhost:${env.port} (db: ${mode}, env: ${env.nodeEnv})`
    );
  });
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
