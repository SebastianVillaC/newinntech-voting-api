import 'dotenv/config';

// Las pruebas usan su propia base, <nombre>_test, para no borrar los datos de desarrollo
export function testDatabaseUrl() {
  if (process.env.TEST_DATABASE_URL) return process.env.TEST_DATABASE_URL;

  const url = new URL(process.env.DATABASE_URL ?? '');
  url.pathname = `${url.pathname}_test`;
  return url.toString();
}
