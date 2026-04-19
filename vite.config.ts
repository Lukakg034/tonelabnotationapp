import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    /** Bind IPv4 (and LAN); default on some Windows setups only listened on ::1, breaking clients that use 127.0.0.1. */
    host: true,
    port: 5173,
  },
})
