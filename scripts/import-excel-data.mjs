import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import { vocabUnit1to3 } from '../src/data/vocabUnit1to3.js';
import { vocabUnit4to6 } from '../src/data/vocabUnit4to6.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const IMAGES_DIR = path.join(ROOT_DIR, 'public', 'images');
const MANIFEST_PATH = path.join(IMAGES_DIR, 'manifest.json');
const VOCAB_JSON_PATH = path.join(ROOT_DIR, 'public', 'vocab.json');
const SRC_VOCAB_JSON_PATH = path.join(ROOT_DIR, 'src', 'data', 'vocabData.json');

const xlsxPath =
  process.argv[2] ||
  'C:\\Users\\Trung Duc\\.gemini\\antigravity\\brain\\dda96574-a613-4720-a771-e92282441ce5\\.user_uploaded\\media_1797153928226_19c409fa.xlsx';

const existingList = [...vocabUnit1to3, ...vocabUnit4to6];
const existingByKey = new Map(
  existingList.map((item) => [`${item.unit}::${item.word.toLowerCase().trim()}`, item])
);
const existingByWord = new Map(
  existingList.map((item) => [item.word.toLowerCase().trim(), item])
);

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'into', 'your', 'our', 'are', 'was',
  'were', 'will', 'can', 'has', 'have', 'had', 'not', 'but', 'all', 'one', 'two', 'more',
  'when', 'they', 'their', 'them', 'you', 'his', 'her', 'she', 'its', 'how', 'who', 'what',
  'make', 'makes', 'made', 'using', 'used', 'good', 'very', 'also', 'only', 'just', 'like',
  'out', 'get', 'gets', 'about', 'after', 'before', 'every', 'each', 'many', 'much', 'most'
]);

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function cleanNote(raw) {
  const s = String(raw || '').trim();
  if (!s || s === '0' || s === '.' || /vl\s*nghỉ/i.test(s) || /^ngưng$/i.test(s)) return '';
  return s.replace(/:\s*$/, '');
}

function extractKeywords(word, exampleEn, note) {
  const kws = [word];
  const lowerWord = word.toLowerCase();

  // Extract concise English clue words from note if present
  if (note && /^[a-zA-Z0-9\s,./()–-]+$/.test(note)) {
    const parts = note
      .split(/[,;/]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 3 && s.length <= 28 && s.toLowerCase() !== lowerWord);
    for (const p of parts.slice(0, 2)) {
      if (!kws.some((k) => k.toLowerCase() === p.toLowerCase())) kws.push(p);
    }
  }

  // Pull 2 meaningful context words from the English example sentence
  if (exampleEn) {
    const tokens = exampleEn
      .replace(/[^a-zA-Z0-9\s'-]/g, ' ')
      .split(/\s+/)
      .map((t) => t.replace(/^'+|'+$/g, ''))
      .filter((t) => t.length >= 4 && !STOPWORDS.has(t.toLowerCase()) && !lowerWord.includes(t.toLowerCase()));

    for (const tok of tokens) {
      if (kws.length >= 4) break;
      if (!kws.some((k) => k.toLowerCase() === tok.toLowerCase())) {
        kws.push(tok.toLowerCase());
      }
    }
  }

  return kws.slice(0, 4);
}

async function main() {
  console.log(`Reading Excel file: ${xlsxPath}`);
  const buffer = fs.readFileSync(xlsxPath);
  const zip = await JSZip.loadAsync(buffer);

  // 1. Parse drawing relationships (rId -> target path)
  const relsXml = await zip.file('xl/drawings/_rels/drawing1.xml.rels')?.async('string');
  const drawingXml = await zip.file('xl/drawings/drawing1.xml')?.async('string');

  const rIdToTarget = new Map();
  if (relsXml) {
    const relRegex = /<Relationship\b[^>]*>/g;
    for (const m of relsXml.matchAll(relRegex)) {
      const tag = m[0];
      const idMatch = tag.match(/Id="([^"]+)"/);
      const targetMatch = tag.match(/Target="([^"]+)"/);
      if (idMatch && targetMatch) {
        let target = targetMatch[1].replace(/^\/+/, '');
        if (target.startsWith('../')) target = 'xl/' + target.slice(3);
        rIdToTarget.set(idMatch[1], target);
      }
    }
  }

  // 2. Map 0-based row -> media file path inside zip
  const rowToMedia = new Map();
  if (drawingXml) {
    const anchorRegex = /<(?:xdr:)?(?:oneCellAnchor|twoCellAnchor)\b[\s\S]*?<\/(?:xdr:)?(?:oneCellAnchor|twoCellAnchor)>/g;
    for (const m of drawingXml.matchAll(anchorRegex)) {
      const block = m[0];
      const rowMatch = block.match(/<(?:xdr:)?from>[\s\S]*?<(?:xdr:)?row>(\d+)<\/(?:xdr:)?row>/);
      const embedMatch = block.match(/r:embed="([^"]+)"/);
      if (rowMatch && embedMatch) {
        const rowIndex0 = Number(rowMatch[1]);
        const mediaPath = rIdToTarget.get(embedMatch[1]);
        if (mediaPath) {
          rowToMedia.set(rowIndex0, mediaPath);
        }
      }
    }
  }

  console.log(`Mapped ${rowToMedia.size} embedded images by row index.`);

  // 3. Parse spreadsheet cells
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  fs.mkdirSync(IMAGES_DIR, { recursive: true });

  let currentUnit = 'UNIT 1';
  const items = [];
  const manifest = { generatedAt: new Date().toISOString(), images: {} };
  const seen = new Set();
  let extractedImageCount = 0;

  for (let rowIdx = 0; rowIdx < rows.length; rowIdx++) {
    const row = rows[rowIdx];
    const colA = String(row[0] ?? '').trim();
    const colB = String(row[1] ?? '').trim();
    const colD = String(row[3] ?? '').trim(); // Vietnamese example
    const colE = String(row[4] ?? '').trim(); // English example
    const colF = String(row[5] ?? '').trim(); // Note / keyword clue
    const colW = String(row[22] ?? '').trim();
    const colX = String(row[23] ?? '').trim();

    if (/^UNIT\s+\d+/i.test(colA)) {
      currentUnit = colA.toUpperCase().replace(/\s+/g, ' ');
      continue;
    }

    const word = colA || colW;
    const meaning = colB || colX;
    if (!word || !meaning) continue;
    if (/^(đúng|sai)\*?$/i.test(word)) continue;

    // Deduplicate identical word within the same unit (e.g. row 176 duplicate recoup)
    const dedupKey = `${currentUnit}::${word.toLowerCase()}`;
    if (seen.has(dedupKey)) {
      // If duplicate row has an alternate Vietnamese meaning, merge it cleanly
      const prev = items.find(
        (it) => it.unit === currentUnit && it.word.toLowerCase() === word.toLowerCase()
      );
      if (prev && meaning && !prev.meaning.toLowerCase().includes(meaning.toLowerCase())) {
        prev.meaning = `${prev.meaning} / ${meaning}`;
      }
      continue;
    }
    seen.add(dedupKey);

    const existing =
      existingByKey.get(dedupKey) || existingByWord.get(word.toLowerCase()) || null;
    const unitNum = currentUnit.replace(/\D+/g, '') || '1';
    const id = existing?.id || `u${unitNum}-${slugify(word)}`;

    const example = colE || existing?.example || '';
    const exampleVi = colD || existing?.exampleVi || '';
    const note = cleanNote(colF) || existing?.note || '';
    const keywords = extractKeywords(word, example, note);
    const partOfSpeech =
      existing?.partOfSpeech || (word.includes(' ') ? 'noun phrase' : 'term');

    let imageUrl = null;
    const mediaPath = rowToMedia.get(rowIdx);
    if (mediaPath) {
      const zipFile = zip.file(mediaPath);
      if (zipFile) {
        const ext = path.extname(mediaPath).toLowerCase() || '.jpeg';
        const outName = `${id}${ext}`;
        const outPath = path.join(IMAGES_DIR, outName);
        const imgBuf = await zipFile.async('nodebuffer');
        fs.writeFileSync(outPath, imgBuf);
        imageUrl = `/images/${outName}`;
        manifest.images[id] = imageUrl;
        extractedImageCount++;
      }
    }

    items.push({
      id,
      unit: currentUnit,
      word,
      meaning,
      partOfSpeech,
      note,
      keywords,
      example,
      exampleVi,
      imageUrl
    });
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
  fs.writeFileSync(VOCAB_JSON_PATH, JSON.stringify(items, null, 2), 'utf8');
  fs.writeFileSync(SRC_VOCAB_JSON_PATH, JSON.stringify(items, null, 2), 'utf8');

  console.log(`SUCCESS! Exported ${items.length} vocabulary items and ${extractedImageCount} embedded images.`);
  console.log(`Sample item 0:`, items[0]);
  console.log(`Sample item 192:`, items[items.length - 1]);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
