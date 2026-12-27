import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Do not put simulated care, draft articles or reminder controls in production.
const studio = {
  name: 'local-review',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev') injectRoute({ pattern: '/studio', entrypoint: './src/preview/Studio.astro' });
    },
  },
};
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:3000',
  integrations: [studio, sitemap()],
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 3000 },
});
