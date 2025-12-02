import type { IncomingMessage, ServerResponse } from 'node:http';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

let cachedHandler: ((req: IncomingMessage, res: ServerResponse) => Promise<void> | void) | null = null;

async function loadHandler() {
  if (cachedHandler) {
    return cachedHandler;
  }

  const serverEntry = join(
    process.cwd(),
    'dist',
    'projetoIntegradorModulo5',
    'server',
    'server.mjs'
  );

  const mod = await import(pathToFileURL(serverEntry).href);
  cachedHandler = mod.reqHandler ?? mod.default ?? mod.handler;

  if (!cachedHandler) {
    throw new Error('Unable to load Angular SSR handler from dist/projetoIntegradorModulo5/server/server.mjs');
  }

  return cachedHandler;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const ssrHandler = await loadHandler();
  return ssrHandler(req, res);
}

