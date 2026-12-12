/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  setupFiles: ["<rootDir>/tests/setupEnv.ts"],
  transform: {
    "^.+\\.ts$": ["ts-jest", { tsconfig: { rootDir: ".", experimentalDecorators: true, emitDecoratorMetadata: true, esModuleInterop: true, strictPropertyInitialization: false } }],
  },
};
