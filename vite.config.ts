import { defineConfig } from "vite";
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  assetsInclude: ['*/.docx'],
  server: {
    host: "0.0.0.0",
    port: 5155, 
    allowedHosts: ["petrol.wisensor.cl"], 
    proxy: {
      // Proxy para rutas API
      '/api': {
        target: 'http://10.20.7.109:8001/',
        changeOrigin: true,
        secure: false,
      }
    }
  },
  
  optimizeDeps: {
    exclude: [],
  },
});
