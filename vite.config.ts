import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild, mode }) => ({
  plugins: [react()],
  define: {
    // Always a literal, even when unset, so the unused site is tree-shaken out.
    'import.meta.env.VITE_FULL_SITE': JSON.stringify(
      loadEnv(mode, '.', 'VITE_').VITE_FULL_SITE ?? '',
    ),
  },
  server: {
    host: true,
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      // Keep the 3D libraries in their own chunk so the initial UI paints fast.
      // (All of three/r3f — including the GLTF loader used by the optional player
      // models — loads lazily with the hero, after first paint.)
      // This only applies to the client build — during the vite-react-ssg server
      // build three/r3f/gsap are externalized and cannot live in manualChunks.
      output: isSsrBuild
        ? {}
        : {
            manualChunks: {
              three: ['three'],
              r3f: ['@react-three/fiber', '@react-three/drei'],
              gsap: ['gsap'],
            },
          },
    },
  },
}))
