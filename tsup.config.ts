import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'core/index': 'src/core/index.ts',
    'react/index': 'src/react/index.ts',
    'vue/index': 'src/vue/index.ts',
    'vanilla/index': 'src/vanilla/index.ts',
  },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: false,
  treeshake: true,
  target: 'es2020',
  outDir: 'dist',
  external: [
    '@blcklab/freedom',
    '@blcklab/sumijs',
    '@blcklab/sumijs/text',
    '@blcklab/sumijs/fonts/block',
    'react',
    'react-dom',
    'react/jsx-runtime',
    'vue',
  ],
})
