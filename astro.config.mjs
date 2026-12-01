// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://seawasp.com.au',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
