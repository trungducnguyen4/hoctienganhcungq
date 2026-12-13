import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..', '..');
export const PROFILE_DIR = path.join(ROOT_DIR, '.chrome-gemini-profile');
export const IMAGES_DIR = path.join(ROOT_DIR, 'public', 'images');
export const MANIFEST_PATH = path.join(IMAGES_DIR, 'manifest.json');
export const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || 'https://hoctienganhcungq.vercel.app';

export function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe')
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

export function loadManifest() {
  try {
    if (fs.existsSync(MANIFEST_PATH)) {
      return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    }
  } catch {
    // ignore
  }
  return { generatedAt: null, images: {} };
}

export function saveManifest(manifest) {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  manifest.generatedAt = new Date().toISOString();
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
}

export async function launchClonedChrome() {
  fs.mkdirSync(PROFILE_DIR, { recursive: true });

  // Prefer connecting to the visible Cloned Chrome window on CDP port 9333 if running
  try {
    const cdpPort = process.env.CHROME_CDP_PORT || '9333';
    const check = await fetch(`http://127.0.0.1:${cdpPort}/json/version`, {
      signal: AbortSignal.timeout(1500)
    });
    if (check.ok) {
      const browser = await chromium.connectOverCDP(`http://127.0.0.1:${cdpPort}`);
      const existingCtx = browser.contexts()[0];
      if (existingCtx) {
        console.log(`[Chrome] Da ket noi vao cua so Cloned Chrome dang hien thi (CDP :${cdpPort})`);
        return existingCtx;
      }
    }
  } catch {
    // Fall back to launching persistent context below
  }

  const executablePath = findChromeExecutable();

  const context = await chromium.launchPersistentContext(PROFILE_DIR, {
    executablePath,
    channel: executablePath ? undefined : 'chrome',
    headless: false,
    viewport: { width: 1280, height: 860 },
    args: ['--start-maximized']
  });

  return context;
}

/**
 * Collects all large images across both Light DOM and open Shadow DOMs.
 */
async function collectLargeImages(page) {
  return await page.evaluate(() => {
    const results = [];
    const visit = (root) => {
      if (!root) return;
      const imgs = root.querySelectorAll ? root.querySelectorAll('img') : [];
      for (const img of imgs) {
        if (
          img.complete &&
          img.naturalWidth >= 200 &&
          img.naturalHeight >= 200 &&
          img.src &&
          !img.src.includes('avatar') &&
          !img.src.includes('profile') &&
          !img.src.includes('googleusercontent.com/a/')
        ) {
          results.push({
            src: img.src,
            width: img.naturalWidth,
            height: img.naturalHeight
          });
        }
      }
      const all = root.querySelectorAll ? root.querySelectorAll('*') : [];
      for (const el of all) {
        if (el.shadowRoot) visit(el.shadowRoot);
      }
    };
    visit(document);
    return results;
  });
}

/**
 * Generates an illustration using the logged-in Gemini web UI based on the example sentence
 * and saves it to public/images/<id>.png.
 */
export async function generateImageInGemini(
  page,
  { id, word, meaning, example, keywords },
  onProgress = () => {}
) {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  const report = (step, label, detail = '', elapsedSec = 0) => {
    onProgress({
      id,
      word,
      step,
      totalSteps: 5,
      label,
      detail,
      elapsedSec,
      updatedAt: new Date().toISOString()
    });
  };

  report(1, 'Mở trang Gemini (Chế độ Hình ảnh)', 'Đang tải https://gemini.google.com/app ...');
  await page.goto('https://gemini.google.com/app', { waitUntil: 'domcontentloaded', timeout: 60000 });

  // Wait for prompt input box (supports both chat box & Image Studio "Mô tả hình ảnh của bạn")
  const inputSelectors = [
    'rich-textarea div[contenteditable="true"]',
    'div[role="textbox"][contenteditable="true"]',
    'textarea[placeholder*="Mô tả"]',
    'textarea[placeholder*="Describe"]',
    'textarea'
  ];

  let inputEl = null;
  for (const sel of inputSelectors) {
    try {
      const locator = page.locator(sel).first();
      await locator.waitFor({ state: 'visible', timeout: 15000 });
      inputEl = locator;
      break;
    } catch {
      // try next selector
    }
  }

  if (!inputEl) {
    throw new Error(
      'Không tìm thấy ô nhập prompt trên Gemini. Hãy đăng nhập tài khoản Gmail Pro trên cửa sổ Cloned Chrome trước.'
    );
  }

  // Try activating the "Hình ảnh" / "Create image" tool chip if visible (like Gemini Pro Image Studio)
  try {
    const imgToolBtn = page
      .locator(
        'button:has-text("Hình ảnh"), button:has-text("Tạo hình ảnh"), button:has-text("Create image"), button:has-text("Images")'
      )
      .first();
    if (await imgToolBtn.isVisible({ timeout: 2500 }).catch(() => false)) {
      const pressed = await imgToolBtn.getAttribute('aria-pressed');
      if (pressed !== 'true') {
        await imgToolBtn.click();
        await page.waitForTimeout(800);
      }
    }
  } catch {
    // proceed even if already in image mode or chip not present
  }

  const beforeImgs = await collectLargeImages(page);
  const beforeSet = new Set(beforeImgs.map((i) => i.src));

  const kwList = Array.isArray(keywords) && keywords.length ? keywords.join(', ') : word;
  const fullPrompt = example
    ? `Generate an image (16:9 landscape, clean modern flat editorial illustration, bright vivid colors, strictly NO text, NO letters, NO words, NO watermarks). Illustrate the exact real-world scene described in this example sentence: "${example}". Key visual elements: ${kwList}.`
    : `Generate an image (16:9 landscape, clean modern flat editorial illustration, strictly NO text or watermarks) depicting a real-world scene for "${word}" (${meaning}).`;

  report(2, 'Gửi prompt theo câu ví dụ', fullPrompt);
  await inputEl.click();
  await page.waitForTimeout(250);
  await page.keyboard.insertText(fullPrompt);
  await page.waitForTimeout(500);

  // Try clicking explicit Send button first (works in both EN & VI Gemini UI), fallback to Enter
  const sendBtn = page
    .locator(
      'button[aria-label*="Send"], button[aria-label*="Gửi"], button.send-button, button[data-test-id="send-button"]'
    )
    .first();

  if (await sendBtn.isVisible().catch(() => false)) {
    await sendBtn.click();
  } else {
    await page.keyboard.press('Enter');
  }

  console.log(`[Gemini] Da gui prompt cho "${word}", dang cho Gemini ve anh...`);

  // Wait up to 95s for a new generated image to appear
  let targetImg = null;
  const startWait = Date.now();
  const deadline = startWait + 95000;

  while (Date.now() < deadline) {
    const elapsedSec = Math.round((Date.now() - startWait) / 1000);
    report(
      3,
      'AI Gemini đang vẽ hình minh họa...',
      `Đã chờ ${elapsedSec}s / 95s — đang theo dõi cửa sổ Cloned Chrome`,
      elapsedSec
    );

    await page.waitForTimeout(2000);
    const currentImgs = await collectLargeImages(page);
    const candidate = [...currentImgs].reverse().find((img) => !beforeSet.has(img.src));

    if (candidate) {
      targetImg = candidate;
      break;
    }
  }

  if (!targetImg) {
    throw new Error(
      `Hết 95s chờ Gemini vẽ ảnh cho "${word}". Hãy nhìn cửa sổ Cloned Chrome xem Gemini có báo giới hạn hoặc cần chọn công cụ Tạo hình ảnh không.`
    );
  }

  report(4, 'Đang tải & lưu hình ảnh', 'Lưu ảnh vào public/images/ và cập nhật manifest...');
  const outPath = path.join(IMAGES_DIR, `${id}.png`);

  let imageDataUrl = null;
  let saved = false;
  try {
    const base64Data = await page.evaluate(async (src) => {
      const res = await fetch(src);
      const blob = await res.blob();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }, targetImg.src);

    const commaIdx = base64Data.indexOf(',');
    if (commaIdx !== -1) {
      fs.writeFileSync(outPath, Buffer.from(base64Data.slice(commaIdx + 1), 'base64'));
      imageDataUrl = base64Data;
      saved = true;
    }
  } catch {
    // fallback to element screenshot below
  }

  if (!saved) {
    const imgLocator = page.locator(`img[src="${targetImg.src}"]`).last();
    await imgLocator.scrollIntoViewIfNeeded();
    const buf = await imgLocator.screenshot({ path: outPath });
    imageDataUrl = `data:image/png;base64,${buf.toString('base64')}`;
  }

  const manifest = loadManifest();
  manifest.images[id] = `/images/${id}.png`;
  saveManifest(manifest);

  const publicUrl = `${PUBLIC_BASE_URL}/images/${id}.png`;
  report(5, 'Hoàn tất tạo ảnh!', `Đã lưu ảnh và sẵn sàng hiển thị (${publicUrl})`);

  return {
    id,
    word,
    imageUrl: `/images/${id}.png`,
    localBridgeUrl: `http://localhost:${process.env.BRIDGE_PORT || 3456}/images/${id}.png`,
    publicUrl,
    imageDataUrl,
    filePath: outPath
  };
}
