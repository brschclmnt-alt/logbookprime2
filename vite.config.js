import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            manifest: {
                name: 'Logbook Prime',
                short_name: 'Logbook',
                theme_color: '#0E0D0B',
                background_color: '#0E0D0B',
                icons: [
                    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
                ]
            }
        })
    ],
    build: {
        chunkSizeWarningLimit: 700,
        rollupOptions: {
            output: {
                manualChunks: {
                    vendor_react: ['react', 'react-dom'],
                    vendor_charts: ['recharts'],
                    vendor_motion: ['framer-motion', '@use-gesture/react'],
                    vendor_db: ['dexie', 'dexie-react-hooks']
                }
            }
        }
    }
});
