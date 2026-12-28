import { spawn } from 'child_process';
import { once } from 'events';
import { join } from 'path';

/**
 * Starts a real, empty Postgres engine and points the app at it, so tests need
 * no installation and can never touch a developer's database.
 */
export async function startDatabase() {
  const child = spawn(
    process.execPath,
    [join(__dirname, 'database-server.mjs')],
    { stdio: ['pipe', 'pipe', 'inherit'] },
  );
  const port = await Promise.race([
    once(child.stdout, 'data').then(([line]) => String(line).trim()),
    once(child, 'exit').then(([code]) => {
      throw new Error(`Test database exited with code ${code}`);
    }),
  ]);
  Object.assign(process.env, {
    DB_HOST: '127.0.0.1',
    DB_PORT: port,
    DB_USERNAME: 'postgres',
    DB_PASSWORD: 'postgres',
    DB_NAME: 'postgres',
  });
  return {
    stop: async () => {
      child.stdin.end();
      await once(child, 'exit');
    },
  };
}
