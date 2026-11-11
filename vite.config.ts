import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createRoomieApiMiddleware } from './server/index.js';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'roomie-express-api',
      configureServer(server) {
        const apiApp = createRoomieApiMiddleware();
        server.middlewares.use(apiApp);
      },
    },
  ],
});
