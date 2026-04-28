module.exports = {
  testEnvironment: "node",
  roots: ["<rootDir>/src/tests"],
  setupFilesAfterEnv: ["<rootDir>/src/tests/setup.js"],
  collectCoverageFrom: [
    "src/**/*.js",
    "!src/tests/**",
    "!src/config/**",
    "!**/node_modules/**"
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  },
  testTimeout: 10000,
  verbose: true
};
