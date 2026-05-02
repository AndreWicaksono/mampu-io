import nextJest from 'next/jest.js'

const createJestConfig = nextJest({
    dir: './',
})

/** @type {import('jest').Config} */
const config = {
    // Try removing <rootDir>/ if the file is definitely in the root
    setupFilesAfterEnv: ['./jest.setup.ts'],
    testEnvironment: 'jest-environment-jsdom',
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1',
    },
    // Keep Playwright E2E tests out of Jest
    testPathIgnorePatterns: ['/node_modules/', '<rootDir>/e2e/'],
}

export default createJestConfig(config)