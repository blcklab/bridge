import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'core/index': 'src/core/index.ts',
    'core/theme': 'src/core/theme.ts',
    'react/index': 'src/react/index.tsx',
    'vue/index': 'src/vue/index.ts',
    'vanilla/index': 'src/vanilla/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: false,
  treeshake: true,
  target: 'es2020',
  outDir: 'dist',
  external: ['@blcklab/freedom', 'react', 'react-dom', 'react/jsx-runtime', 'vue'],
})
