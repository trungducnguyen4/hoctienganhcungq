import { spawn } from 'node:child_process';

const PORT = Number(process.env.BRIDGE_PORT || 3456);
const SUBDOMAIN = process.env.TUNNEL_SUBDOMAIN || 'hoctienganhcungq-bridge';
const PING_INTERVAL_MS = 60_000; // Ping every 60s to prevent idle timeout
const RESTART_DELAY_MS = 3_000;

let activeUrl = null;
let child = null;
let pingTimer = null;

async function pingTunnel() {
  if (!activeUrl) return;
  try {
    const res = await fetch(`${activeUrl}/api/health`, {
      headers: { 'Bypass-Tunnel-Reminder': 'true' },
      signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) {
      console.warn(`[Tunnel KeepAlive] Ping HTTP ${res.status} -> khoi dong lai tunnel...`);
      restartTunnel();
    } else {
      console.log(`[Tunnel KeepAlive] OK (${new Date().toLocaleTimeString()}) -> ${activeUrl}`);
    }
  } catch (err) {
    console.warn(`[Tunnel KeepAlive] Mat ket noi (${err.message}) -> tu dong ket noi lai...`);
    restartTunnel();
  }
}

function restartTunnel() {
  if (pingTimer) {
    clearInterval(pingTimer);
    pingTimer = null;
  }
  if (child) {
    try {
      child.kill();
    } catch {
      // ignore
    }
    child = null;
  }
  activeUrl = null;
  setTimeout(startTunnel, RESTART_DELAY_MS);
}

function startTunnel() {
  console.log(`[Tunnel] Dang mo Public HTTPS Tunnel co dinh: https://${SUBDOMAIN}.loca.lt -> localhost:${PORT}`);
  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  child = spawn(npxCmd, ['-y', 'localtunnel', '--port', String(PORT), '--subdomain', SUBDOMAIN], {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true
  });

  child.stdout.on('data', (chunk) => {
    const text = chunk.toString().trim();
    console.log(`[Tunnel] ${text}`);
    const match = text.match(/https:\/\/[^\s]+/);
    if (match) {
      activeUrl = match[0];
      console.log(`[Tunnel] READY: ${activeUrl} (KeepAlive ping moi 60 giay)`);
      if (pingTimer) clearInterval(pingTimer);
      pingTimer = setInterval(pingTunnel, PING_INTERVAL_MS);
    }
  });

  child.stderr.on('data', (chunk) => {
    console.error(`[Tunnel Error] ${chunk.toString().trim()}`);
  });

  child.on('exit', (code) => {
    console.warn(`[Tunnel] Da dong (exit code ${code}). Tu dong mo lai sau ${RESTART_DELAY_MS / 1000}s...`);
    if (pingTimer) {
      clearInterval(pingTimer);
      pingTimer = null;
    }
    activeUrl = null;
    child = null;
    setTimeout(startTunnel, RESTART_DELAY_MS);
  });
}

startTunnel();
