import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..', '..');
export const PROFILE_DIR = path.join(ROOT_DIR, '.chrome-gemini-profile');
export const IMAGES_DIR = path.join(ROOT_DIR, 'public', 'images');
export const MANIFEST_PATH = path.join(IMAGES_DIR, 'manifest.json');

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
 * Generates an illustration using the logged-in Gemini web UI based on the example sentence
 * and saves it to public/images/<id>.png.
 */
export async function generateImageInGemini(page, { id, word, meaning, example, keywords }) {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });

  await page.goto('https://gemini.google.com/app', { waitUntil: 'domcontentloaded', timeout: 60000 });

  // Wait for prompt input box (if user is not logged in, this will time out with a clear message)
  const inputSelectors = [
    'rich-textarea div[contenteditable="true"]',
    'div[role="textbox"][contenteditable="true"]',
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
      'Không tìm thấy ô nhập prompt trên Gemini. Có thể bạn chưa đăng nhập Google — hãy chạy "npm run gemini:login" trước.'
    );
  }

  // Record existing large images before prompting
  const beforeSrcs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('img'))
      .filter((img) => img.naturalWidth >= 200)
      .map((img) => img.src)
  );
  const beforeSet = new Set(beforeSrcs);

  const kwList = Array.isArray(keywords) && keywords.length ? keywords.join(', ') : word;
  const fullPrompt = example
    ? `Create an image (16:9 landscape, clean modern flat editorial illustration, bright vivid colors, strictly NO text, NO letters, NO words, NO watermarks in the image). Illustrate the exact real-world scene described in this example sentence: "${example}". Visually highlight the key elements related to: ${kwList}.`
    : `Create an image (16:9 landscape, clean modern flat editorial illustration, strictly NO text or watermarks) depicting a real-world scene for "${word}" (${meaning}).`;

  await inputEl.click();
  await page.waitForTimeout(250);
  await page.keyboard.insertText(fullPrompt);
  await page.waitForTimeout(500);
  await page.keyboard.press('Enter');
  console.log(`[Gemini] Da gui prompt cho "${word}", dang cho Gemini ve anh...`);

  // Wait up to 90s for a new generated image to appear
  let targetImg = null;
  const deadline = Date.now() + 90000;

  while (Date.now() < deadline) {
    await page.waitForTimeout(2000);
    const candidate = await page.evaluate((existing) => {
      const imgs = Array.from(document.querySelectorAll('img'));
      for (let i = imgs.length - 1; i >= 0; i--) {
        const img = imgs[i];
        if (
          img.complete &&
          img.naturalWidth >= 256 &&
          img.naturalHeight >= 256 &&
          img.src &&
          !existing.includes(img.src) &&
          !img.src.includes('avatar') &&
          !img.src.includes('profile')
        ) {
          return { src: img.src, width: img.naturalWidth, height: img.naturalHeight };
        }
      }
      return null;
    }, Array.from(beforeSet));

    if (candidate) {
      targetImg = candidate;
      break;
    }
  }

  if (!targetImg) {
    throw new Error(`Hết thời gian chờ Gemini tạo ảnh cho từ "${word}".`);
  }

  const outPath = path.join(IMAGES_DIR, `${id}.png`);

  // Capture image cleanly via authenticated page fetch or element screenshot fallback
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
      saved = true;
    }
  } catch {
    // fallback to element screenshot below
  }

  if (!saved) {
    const imgLocator = page.locator(`img[src="${targetImg.src}"]`).last();
    await imgLocator.scrollIntoViewIfNeeded();
    await imgLocator.screenshot({ path: outPath });
  }

  const manifest = loadManifest();
  manifest.images[id] = `/images/${id}.png`;
  saveManifest(manifest);

  return {
    id,
    word,
    imageUrl: `/images/${id}.png`,
    filePath: outPath
  };
}
