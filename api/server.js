const { join } = require('node:path');
const { pathToFileURL } = require('node:url');

let cachedHandler = null;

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
    cachedHandler = mod.reqHandler || mod.default || mod.handler;

    if (!cachedHandler) {
        throw new Error('Unable to load Angular SSR handler from dist/projetoIntegradorModulo5/server/server.mjs');
    }

    return cachedHandler;
}

module.exports = async function handler(req, res) {
    const ssrHandler = await loadHandler();
    return ssrHandler(req, res);
};

