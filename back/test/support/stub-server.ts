import { createServer, IncomingMessage } from 'http';
import { AddressInfo } from 'net';

export interface StubRequest {
  path: string;
  query: URLSearchParams;
  body: any;
}
type Handler = (request: StubRequest) => { status?: number; body: unknown };

async function readBody(req: IncomingMessage) {
  let text = '';
  for await (const chunk of req) text += chunk;
  return text ? JSON.parse(text) : undefined;
}

/** A local HTTP server standing in for a third-party API. */
export async function startStub(handler: Handler) {
  const requests: StubRequest[] = [];
  const server = createServer(async (req, res) => {
    const url = new URL(req.url!, 'http://stub');
    const request = {
      path: url.pathname,
      query: url.searchParams,
      body: await readBody(req),
    };
    requests.push(request);
    const { status = 200, body } = handler(request);
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    requests,
    stop: () => new Promise((resolve) => server.close(resolve)),
  };
}
