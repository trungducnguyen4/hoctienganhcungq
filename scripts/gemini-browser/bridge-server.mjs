import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { vocabUnit1to3 } from '../../src/data/vocabUnit1to3.js';
import { vocabUnit4to6 } from '../../src/data/vocabUnit4to6.js';
import {
  ROOT_DIR,
  PROFILE_DIR,
  IMAGES_DIR,
  PUBLIC_BASE_URL,
  launchClonedChrome,
  loadManifest,
  generateImageInGemini
} from './shared.mjs';

const execFileAsync = promisify(execFile);
const PORT = Number(process.env.BRIDGE_PORT || 3456);
const ALL_VOCAB = [...vocabUnit1to3, ...vocabUnit4to6];

let browserContext = null;
let busy = false;
let currentProgress = {
  status: 'idle',
  step: 0,
  totalSteps: 5,
  label: 'Sẵn sàng tạo ảnh',
  detail: '',
  word: null,
  id: null,
  elapsedSec: 0,
  publicUrl: null
};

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

async function publishImagesToGit() {
  try {
    await execFileAsync('git', ['add', 'public/images'], { cwd: ROOT_DIR });
    const { stdout: statusOut } = await execFileAsync('git', ['status', '--porcelain', 'public/images'], {
      cwd: ROOT_DIR
    });
    if (!statusOut.trim()) {
      return { pushed: false, message: 'Không có ảnh mới cần đẩy lên Vercel.' };
    }
    await execFileAsync('git', ['commit', '-m', 'chore: add generated Gemini images'], { cwd: ROOT_DIR });
    await execFileAsync('git', ['push'], { cwd: ROOT_DIR });
    return { pushed: true, message: 'Đã đẩy ảnh lên GitHub → Vercel đang tự động cập nhật Public URL!' };
  } catch (err) {
    return { pushed: false, message: `Chưa tự đẩy git được: ${err.message}` };
  }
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

  // Serve generated images directly from bridge (works immediately even from Vercel HTTPS!)
  if (req.method === 'GET' && url.pathname.startsWith('/images/')) {
    const fileName = path.basename(url.pathname);
    const fullPath = path.join(IMAGES_DIR, fileName);
    if (fs.existsSync(fullPath)) {
      const ext = path.extname(fileName).toLowerCase();
      const mime = ext === '.json' ? 'application/json' : ext === '.jpg' ? 'image/jpeg' : 'image/png';
      res.writeHead(200, {
        'Content-Type': mime,
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache'
      });
      return fs.createReadStream(fullPath).pipe(res);
    }
    return sendJson(res, 404, { error: 'Image not found' });
  }

  if (req.method === 'GET' && url.pathname === '/api/health') {
    const manifest = loadManifest();
    return sendJson(res, 200, {
      online: true,
      busy,
      publicBaseUrl: PUBLIC_BASE_URL,
      profileDir: PROFILE_DIR,
      imageCount: Object.keys(manifest.images || {}).length,
      totalVocab: ALL_VOCAB.length,
      progress: currentProgress
    });
  }

  if (req.method === 'GET' && url.pathname === '/api/progress') {
    return sendJson(res, 200, { busy, ...currentProgress });
  }

  if (req.method === 'GET' && url.pathname === '/api/debug-screenshot') {
    try {
      const page = await getBrowserPage();
      const debugPath = path.join(ROOT_DIR, '.chrome-gemini-profile', 'debug-latest.png');
      await page.screenshot({ path: debugPath, fullPage: false });
      return sendJson(res, 200, {
        ok: true,
        url: page.url(),
        title: await page.title(),
        path: debugPath
      });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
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

  if (req.method === 'POST' && url.pathname === '/api/publish') {
    const result = await publishImagesToGit();
    return sendJson(res, 200, { ok: result.pushed, ...result, publicBaseUrl: PUBLIC_BASE_URL });
  }

  if (req.method === 'POST' && url.pathname === '/api/generate-image') {
    if (busy) {
      return sendJson(res, 429, {
        error: `Gemini Browser đang bận tạo ảnh cho "${currentProgress.word || '...'}", vui lòng chờ xong.`
      });
    }
    busy = true;
    try {
      const body = await readBody(req);
      if (!body.id || !body.word) {
        return sendJson(res, 400, { error: 'Thiếu trường id hoặc word.' });
      }
      currentProgress = {
        status: 'running',
        step: 1,
        totalSteps: 5,
        label: 'Khởi động Cloned Chrome...',
        detail: `Chuẩn bị vẽ ảnh cho "${body.word}"`,
        word: body.word,
        id: body.id,
        elapsedSec: 0,
        publicUrl: null
      };

      const page = await getBrowserPage();
      const result = await generateImageInGemini(
        page,
        {
          id: body.id,
          word: body.word,
          meaning: body.meaning || '',
          example: body.example || '',
          keywords: body.keywords || []
        },
        (prog) => {
          currentProgress = { status: 'running', ...prog };
        }
      );

      // Optional auto-publish to GitHub -> Vercel Public URL
      let publishInfo = null;
      if (body.autoPublish !== false) {
        currentProgress = {
          status: 'running',
          step: 5,
          totalSteps: 5,
          label: 'Đang publish Public URL lên Vercel...',
          detail: result.publicUrl,
          word: body.word,
          id: body.id,
          elapsedSec: 0,
          publicUrl: result.publicUrl
        };
        publishInfo = await publishImagesToGit();
      }

      currentProgress = {
        status: 'done',
        step: 5,
        totalSteps: 5,
        label: 'Hoàn tất tạo ảnh!',
        detail: publishInfo?.message || 'Đã lưu ảnh thành công.',
        word: body.word,
        id: body.id,
        elapsedSec: 0,
        publicUrl: result.publicUrl
      };

      return sendJson(res, 200, { ok: true, ...result, publishInfo });
    } catch (err) {
      console.error('[Bridge Error]', err);
      currentProgress = {
        status: 'error',
        step: currentProgress.step || 1,
        totalSteps: 5,
        label: 'Gặp lỗi khi tạo ảnh',
        detail: err.message,
        word: currentProgress.word,
        id: currentProgress.id,
        elapsedSec: currentProgress.elapsedSec || 0,
        publicUrl: null
      };
      return sendJson(res, 500, { error: err.message });
    } finally {
      busy = false;
    }
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, async () => {
  console.log(`Gemini Browser Bridge dang chay tai http://localhost:${PORT}`);
  console.log(`Public URL goc: ${PUBLIC_BASE_URL}`);
  console.log('Dang mo Cloned Chrome Browser vao https://gemini.google.com/app ...');
  try {
    const page = await getBrowserPage();
    await page.goto('https://gemini.google.com/app', { waitUntil: 'domcontentloaded' });
    console.log('San sang nhan yeu cau tao anh tu Web App va n8n!');
  } catch (err) {
    console.error('Chua mo duoc Cloned Chrome luc khoi dong (se thu lai khi co yeu cau):', err.message);
  }
});
