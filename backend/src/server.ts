import './lib/env';
import { createApp } from './app';

const port = Number(process.env.PORT || 4000);
const app = createApp();

app.listen(port, () => {
  console.log(
    `[Panorama Group Backend] API server listening on http://localhost:${port} (branch: ${process.env.NEON_BRANCH || 'local'})`
  );
});
