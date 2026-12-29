import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        environment: 'node',
        setupFiles: ['./tests/setup.js'],
        globals: true,
        fileParallelism: false,
        testTimeout: 10000,
        hookTimeout: 10000
    }
})