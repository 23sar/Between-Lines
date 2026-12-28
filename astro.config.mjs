import { defineConfig } from 'astro/config';

// Static output keeps the first release simple: no server or database required.
export default defineConfig({
  output: 'static',
});
