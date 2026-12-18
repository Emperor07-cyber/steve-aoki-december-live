import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the built site works at the domain root
// and at a subpath such as GitHub Pages project sites.
export default defineConfig({
  plugins: [react()],
  base: './',
});
