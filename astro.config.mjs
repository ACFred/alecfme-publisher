import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { markdownProcessorOptions } from './src/markdown-plugins.mjs';

export default defineConfig({
  // Absolute URLs everywhere — OG tags and JSON-LD (Phase 6) need this.
  site: 'https://www.alecf.me',
  markdown: {
    // Sätteri processor with pubtool's block-style + figure-caption mapping.
    processor: satteri(markdownProcessorOptions),
  },
});
