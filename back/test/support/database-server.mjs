// Embedded Postgres on a local port: node database-server.mjs [dataDir] [port]
// Prints the port once ready, and exits when its stdin is closed.
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const [dataDir, port = '0'] = process.argv.slice(2);
const db = await PGlite.create(dataDir || undefined);
const server = new PGLiteSocketServer({
  db,
  host: '127.0.0.1',
  port: Number(port),
  maxConnections: 20,
});
await server.start();
console.log(server.getServerConn().split(':').pop());

process.stdin.resume();
process.stdin.on('end', async () => {
  await server.stop();
  await db.close();
  process.exit(0);
});
