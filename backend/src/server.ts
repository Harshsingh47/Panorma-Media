import './lib/env';
import { createApp } from './app';
import { prisma } from './lib/db';

const port = Number(process.env.PORT || 4000);
const app = createApp();

app.listen(port, () => {
  console.log(
    `[Panorama Group Backend] API server listening on http://localhost:${port} (branch: ${process.env.NEON_BRANCH || 'local'})`
  );
  // Warm up the Neon pool in the background so cold-start requests do not stall.
  void prisma.$connect().catch(() => {});
});
