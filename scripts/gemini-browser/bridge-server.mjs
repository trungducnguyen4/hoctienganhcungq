import http from 'node:http';
import { vocabUnit1to3 } from '../../src/data/vocabUnit1to3.js';
import { vocabUnit4to6 } from '../../src/data/vocabUnit4to6.js';
import {
  PROFILE_DIR,
  launchClonedChrome,
  loadManifest,
  generateImageInGemini
} from './shared.mjs';

const PORT = Number(process.env.BRIDGE_PORT || 3456);
const ALL_VOCAB = [...vocabUnit1to3, ...vocabUnit4to6];

let browserContext = null;
let busy = false;

async function getBrowserPage() {
  if (!browserContext) {
    browserContext = await launchClonedChrome();
    browserContext.on('close', () => {
      browserContext = null;
    });
  }
  const pages = browserContext.pages();
  return pages[0] || (await browserContext.newPage());
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/api/health') {
    const manifest = loadManifest();
    return sendJson(res, 200, {
      online: true,
      busy,
      profileDir: PROFILE_DIR,
      imageCount: Object.keys(manifest.images || {}).length,
      totalVocab: ALL_VOCAB.length
    });
  }

  if (req.method === 'GET' && url.pathname === '/api/missing') {
    const unit = url.searchParams.get('unit')?.toUpperCase() || null;
    const limit = Number(url.searchParams.get('limit') || 5);
    const manifest = loadManifest();
    const missing = ALL_VOCAB.filter((item) => {
      if (unit && unit !== 'ALL' && item.unit !== unit) return false;
      return !manifest.images?.[item.id];
    }).slice(0, limit);

    return sendJson(res, 200, { count: missing.length, items: missing });
  }

  if (req.method === 'POST' && url.pathname === '/api/generate-image') {
    if (busy) {
      return sendJson(res, 429, { error: 'Gemini Browser dang ban tao anh khac, vui long thu lai sau vai giay.' });
    }
    busy = true;
    try {
      const body = await readBody(req);
      if (!body.id || !body.word) {
        return sendJson(res, 400, { error: 'Thieu truong id hoac word.' });
      }
      const page = await getBrowserPage();
      const result = await generateImageInGemini(page, {
        id: body.id,
        word: body.word,
        meaning: body.meaning || '',
        example: body.example || '',
        keywords: body.keywords || []
      });
      return sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      console.error('[Bridge Error]', err);
      return sendJson(res, 500, { error: err.message });
    } finally {
      busy = false;
    }
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, async () => {
  console.log(`Gemini Browser Bridge dang chay tai http://localhost:${PORT}`);
  console.log('Dang mo Cloned Chrome Browser vao https://gemini.google.com/app ...');
  try {
    const page = await getBrowserPage();
    await page.goto('https://gemini.google.com/app', { waitUntil: 'domcontentloaded' });
    console.log('San sang nhan yeu cau tao anh tu Web App va n8n!');
  } catch (err) {
    console.error('Chua mo duoc Cloned Chrome luc khoi dong (se thu lai khi co yeu cau):', err.message);
  }
});
