import { testDatabaseUrl } from './testDatabaseUrl';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = testDatabaseUrl();
