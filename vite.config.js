import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base יחסי — האתר עובד ב-GitHub Pages בכל שם ריפו, וגם מקומית
export default defineConfig({
  plugins: [react()],
  base: './',
});
