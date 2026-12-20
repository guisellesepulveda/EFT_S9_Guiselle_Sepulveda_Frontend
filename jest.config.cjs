/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jest-fixed-jsdom',
  roots: ['<rootDir>/src'],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  transform: {
    '^.+\\.[cm]?[jt]sx?$': 'babel-jest',
  },
  // Dependencias de MSW v2 publicadas solo como ESM: se transpilan con Babel para Jest.
  transformIgnorePatterns: ['/node_modules/(?!(rettime|until-async|@open-draft|@mswjs|msw)/)'],
  moduleNameMapper: {
    '\\.(css|less|scss)$': 'identity-obj-proxy',
    '\\.(svg|png|jpe?g|gif|webp|ico)$': '<rootDir>/src/test-utils/fileStub.js',
  },
  testMatch: ['<rootDir>/src/**/*.test.{js,jsx}'],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/test-utils/**', '!src/setupTests.js', '!src/**/*.test.{js,jsx}'],
  coverageDirectory: 'coverage/unit',
  coverageReporters: ['text', 'text-summary', 'html', 'lcov', 'json-summary'],
  coverageThreshold: {
    global: { statements: 80, branches: 80, functions: 80, lines: 80 },
  },
  clearMocks: true,
  restoreMocks: false,
};
