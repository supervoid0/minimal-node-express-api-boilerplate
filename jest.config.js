module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  moduleNameMapper: {
    '^@applicationSchema/schemas$': '<rootDir>/tests/mocks/applicationSchema.js',
    '^@application/schemas$': '<rootDir>/tests/mocks/applicationSchemas.js'
  },
  collectCoverageFrom: [
    'server/**/*.js',
    'middleware/**/*.js',
    'config/**/*.js',
    'utils/**/*.js',
    '!**/node_modules/**'
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 50,
      lines: 50,
      statements: 50
    }
  }
};
