import { defineConfig } from 'vite';

export default defineConfig({
  // Relative addresses, so the game works at a domain's root or in any folder.
  base: './',
  // Lets the environment worker download each place only when it is needed.
  worker: { format: 'es' },
  build: {
    // Three.js alone is larger than Vite's default warning limit.
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        // Libraries change rarely, so returning players keep them cached.
        codeSplitting: {
          groups: [{ name: 'libraries', test: /node_modules/ }],
        },
      },
    },
  },
});
