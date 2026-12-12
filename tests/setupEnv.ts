import "reflect-metadata";

// Quiet logs, and point the app at the test database when one is given.
process.env.NODE_ENV = "test";
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
}
