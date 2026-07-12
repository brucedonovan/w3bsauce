import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.tsx'],
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ['react', '@w3bsauce/core', 'rxjs', 'viem'],
  esbuildOptions(options) {
    options.jsx = 'automatic'
  },
})
