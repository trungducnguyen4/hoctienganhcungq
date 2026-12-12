import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ngrok from '@ngrok/ngrok';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');

function loadEnv() {
  if (!fs.existsSync(ENV_PATH)) return;
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const PORT = Number(process.env.BRIDGE_PORT || 3456);
const AUTHTOKEN = process.env.NGROK_AUTHTOKEN;
const DOMAIN = process.env.NGROK_DOMAIN || 'wise-tweet-aloof.ngrok-free.dev';

if (!AUTHTOKEN) {
  console.error('Thieu NGROK_AUTHTOKEN trong file .env!');
  process.exit(1);
}

async function startNgrok() {
  console.log(`[ngrok] Dang mo Public HTTPS Tunnel co dinh vinh vien: https://${DOMAIN} -> localhost:${PORT}`);
  const listener = await ngrok.forward({
    addr: PORT,
    authtoken: AUTHTOKEN,
    domain: DOMAIN
  });

  console.log(`[ngrok] READY: ${listener.url()}`);
  console.log('[ngrok] Ten mien co dinh vinh vien — khong bi doi URL, khong het han 1h30p!');

  // Keep process alive indefinitely
  setInterval(() => {}, 60_000);
}

startNgrok().catch((err) => {
  console.error('[ngrok Error]', err.message || err);
  process.exit(1);
});
