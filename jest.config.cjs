/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  moduleNameMapper: {
    // CSS Modules -> proxy that returns the className string
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    // Path alias to mirror Vite config
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transform: {
    '^.+\\.(t|j)sx?$': 'babel-jest',
  },
  // graphql-request ships ESM; allow it through the transform
  transformIgnorePatterns: ['/node_modules/(?!(graphql-request)/)'],
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  clearMocks: true,
};
