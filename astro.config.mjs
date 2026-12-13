import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFile, writeFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';

const playerDownload = {
  name: 'player-download',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const local = await readFile(new URL('./.env.production.local', import.meta.url), 'utf8')
        .catch(error => { if (error.code === 'ENOENT') return ''; throw error; });
      const link = process.env.PC_SETUP_URL ?? parseEnv(local).PC_SETUP_URL;
      if (!link || process.env.PUBLIC_SITE_ENV !== 'production') return;
      if (!/^https:\/\/www\.dropbox\.com\/scl\/fo\/[\w-]+\/[\w-]+\?rlkey=[\w-]+(?:&st=[\w-]+)?&dl=0$/.test(link)) {
        throw new Error('Expected a Dropbox folder viewing link in PC_SETUP_URL');
      }
      const file = new URL('.htaccess', dir);
      const rules = await readFile(file, 'utf8');
      const marker = '  # Player PC download';
      if (!rules.includes(marker)) throw new Error('Missing player download marker');
      await writeFile(file, rules.replace(marker, '  RewriteRule ^pcsetup/?$ ' + link + ' [R=302,L,NE,NC]'));
    },
  },
};

export default defineConfig({
  site: 'https://realeyesdisplays.com',
  integrations: [sitemap(), playerDownload],
  output: 'static',
  build: {
    assets: 'assets',
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
