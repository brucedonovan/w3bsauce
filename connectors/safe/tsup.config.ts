import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ['@w3bsauce/core', '@safe-global/safe-apps-sdk', '@safe-global/safe-apps-provider'],
})
