import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const modeArg = args.find((arg) => arg.startsWith('--mode='));
const mode = modeArg?.split('=')[1] ?? 'development';
const isProd = mode === 'production';

const readBool = (value, fallback) => {
  if (value === undefined) {
    return fallback;
  }
  return ['1', 'true', 'yes'].includes(value.toLowerCase());
};

const defaultApiBaseUrl = 'http://localhost:8080/api';
const defaultWeatherBaseUrl = 'https://api.openweathermap.org/data/2.5';
const defaultWeatherKey = 'cb21b7d2b606a0dec9828636e0844625';

const config = {
  production: isProd,
  apiBaseUrl: process.env.API_BASE_URL ?? defaultApiBaseUrl,
  openWeatherBaseUrl: process.env.OPENWEATHER_BASE_URL ?? defaultWeatherBaseUrl,
  openWeatherApiKey: process.env.OPENWEATHER_API_KEY ?? defaultWeatherKey,
  useOpenWeatherOnly: readBool(process.env.USE_OPENWEATHER_ONLY, false)
};

const target = resolve('src', 'environments', isProd ? 'environment.prod.ts' : 'environment.ts');
mkdirSync(dirname(target), { recursive: true });

const fileContents = `export const environment = ${JSON.stringify(config, null, 2)};\n`;
writeFileSync(target, fileContents);

console.log(`Environment file written: ${target}`);

