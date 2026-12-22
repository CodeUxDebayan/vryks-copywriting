import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
// shortcut: assumed production domain; change here and in src/data/site.ts if it differs.
export default defineConfig({ site: 'https://copy.vryks.com', integrations: [sitemap()], build: { inlineStylesheets: 'auto' }, devToolbar: { enabled: false } });
