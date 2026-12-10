import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// host: true exposes the dev server on the local network, so a phone on the same Wi-Fi can open it.
export default defineConfig({
  plugins: [react()],
  server: { port: 8000, host: true },
  preview: { port: 8000, host: true }
});
