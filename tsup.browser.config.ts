import { defineConfig } from 'tsup'

// Separate from the normal package build: the browser entry includes its
// runtime dependencies and does not require a CDN dependency transform.
export default defineConfig({
  entry: { index: 'src/index.ts' },
  outDir: 'dist/browser',
  format: ['esm'],
  platform: 'browser',
  target: 'es2020',
  dts: false,
  sourcemap: true,
  clean: false,
  splitting: false,
  treeshake: true,
  noExternal: [/.*/],
})
