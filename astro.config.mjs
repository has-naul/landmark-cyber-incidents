import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';

// The site is served from https://<user>.github.io/<repository>/ on GitHub Pages.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://has-naul.github.io',
  base: process.env.SITE_BASE ?? '/landmark-cyber-incidents',
  trailingSlash: 'always',
  integrations: [mdx()],
  markdown: {
    processor: satteri({ features: { smartPunctuation: false } }),
    shikiConfig: { theme: 'github-light-high-contrast', wrap: false },
  },
});
