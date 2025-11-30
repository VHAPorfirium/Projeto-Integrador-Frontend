import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { createProxyMiddleware } from 'http-proxy-middleware';
import type { ServerResponse } from 'node:http';
import type { Socket } from 'node:net';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

const backendTarget = process.env['BACKEND_URL'] || 'http://localhost:8080';
const proxyTimeoutMs = Number(process.env['PROXY_TIMEOUT_MS'] || '15000');
const incomingTimeoutMs = Number(process.env['INCOMING_TIMEOUT_MS'] || '15000');
console.log(`[ssr] Proxy target: ${backendTarget} (timeout=${proxyTimeoutMs}ms)`);
app.use(
  '/api',
  createProxyMiddleware({
    target: backendTarget,
    changeOrigin: true,
    secure: false,
    proxyTimeout: proxyTimeoutMs,
    timeout: incomingTimeoutMs,
    on: {
      error(error, req, res) {
        console.error('[proxy] error:', error instanceof Error ? error.message : String(error));
        if ('writeHead' in res) {
          const httpRes = res as ServerResponse;
          httpRes.writeHead(504, { 'Content-Type': 'text/plain' });
          httpRes.end('Gateway Timeout ao contatar o backend.');
        } else {
          (res as Socket).destroy();
        }
      }
    }
  })
);

app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
