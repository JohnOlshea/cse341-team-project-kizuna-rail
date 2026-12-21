import { afterAll, beforeAll, beforeEach, inject } from 'vitest';
import { closeDb, connectToDb, getDb } from '../src/db/connect.js';
import { initializeDatabase } from '../src/db/initialize.js';

// Tests import app.js directly and never load .env via server.js.
// Give tests a throwaway secret so app.js does not fail fast here.
// Real dev / Render still require a real SESSION_SECRET in .env.
if (!process.env.SESSION_SECRET) {
  process.env.SESSION_SECRET = 'test-only-session-secret-do-not-use-in-prod';
}

const connectionString = inject('MONGODB_TEST_URI');

beforeAll(async () => {
  await connectToDb({
    connectionString,
    databaseName: 'kizuna-rail-test'
  });
});

beforeEach(async () => {
  const db = getDb();
  await db.dropDatabase();
  await initializeDatabase(db);
});

afterAll(async () => {
  await closeDb();
});