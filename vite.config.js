import { defineConfig } from 'vite';
import { renderPages, templateFiles } from './scripts/render-pages.js';

export default defineConfig(async ({ isPreview }) => ({
  base: './',
  appType: 'mpa',
  build: isPreview ? {} : { rolldownOptions: { input: await renderPages(process.env.IMPRINT_PUBLIC_URL) } },
  plugins: [
    {
      name: 'imprint-page-templates',
      configureServer(server) {
        server.watcher.add(templateFiles);
        server.watcher.on('change', file => {
          if (templateFiles.includes(file)) server.restart();
        });
      },
    },
  ],
}));
