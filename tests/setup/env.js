const { testDatabaseUrl } = require('./testDatabaseUrl');

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = testDatabaseUrl();
