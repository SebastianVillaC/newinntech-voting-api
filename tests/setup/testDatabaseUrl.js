require('dotenv/config');

// Las pruebas usan una base de datos aparte (<nombre>_test) para no tocar los datos de desarrollo.
const testDatabaseUrl = () => {
  if (process.env.TEST_DATABASE_URL) return process.env.TEST_DATABASE_URL;
  const url = new URL(process.env.DATABASE_URL);
  url.pathname = `${url.pathname}_test`;
  return url.toString();
};

module.exports = { testDatabaseUrl };
