import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3000, // Change to any available port
    host: '127.0.0.1', // Avoid `::1`
  },
});
