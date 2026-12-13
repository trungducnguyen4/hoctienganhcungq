import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import { INITIAL_VOCABULARY } from '../data/vocabulary';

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

  if (note && /^[a-zA-Z0-9\s,./()–-]+$/.test(note)) {
    const parts = note
      .split(/[,;/]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 3 && s.length <= 28 && s.toLowerCase() !== lowerWord);
    for (const p of parts.slice(0, 2)) {
      if (!kws.some((k) => k.toLowerCase() === p.toLowerCase())) kws.push(p);
    }
  }

  if (exampleEn) {
    const tokens = exampleEn
      .replace(/[^a-zA-Z0-9\s'-]/g, ' ')
      .split(/\s+/)
      .map((t) => t.replace(/^'+|'+$/g, ''))
      .filter((t) => t.length >= 4 && !STOPWORDS.has(t.toLowerCase()) && !lowerWord.includes(t.toLowerCase()));
    for (const tok of tokens) {
      if (kws.length >= 4) break;
      if (!kws.some((k) => k.toLowerCase() === tok.toLowerCase())) kws.push(tok.toLowerCase());
    }
  }

  return kws.slice(0, 4);
}

const initialMap = new Map(
  INITIAL_VOCABULARY.map((item) => [item.word.toLowerCase().trim(), item])
);

async function extractEmbeddedImagesByRow(buffer) {
  const rowToDataUrl = new Map();
  try {
    const zip = await JSZip.loadAsync(buffer);
    const relsXml = await zip.file('xl/drawings/_rels/drawing1.xml.rels')?.async('string');
    const drawingXml = await zip.file('xl/drawings/drawing1.xml')?.async('string');
    if (!relsXml || !drawingXml) return rowToDataUrl;

    const rIdToTarget = new Map();
    for (const m of relsXml.matchAll(/<Relationship\b[^>]*>/g)) {
      const tag = m[0];
      const idMatch = tag.match(/Id="([^"]+)"/);
      const targetMatch = tag.match(/Target="([^"]+)"/);
      if (idMatch && targetMatch) {
        let target = targetMatch[1].replace(/^\/+/, '');
        if (target.startsWith('../')) target = 'xl/' + target.slice(3);
        rIdToTarget.set(idMatch[1], target);
      }
    }

    const anchorRegex = /<(?:xdr:)?(?:oneCellAnchor|twoCellAnchor)\b[\s\S]*?<\/(?:xdr:)?(?:oneCellAnchor|twoCellAnchor)>/g;
    for (const m of drawingXml.matchAll(anchorRegex)) {
      const block = m[0];
      const rowMatch = block.match(/<(?:xdr:)?from>[\s\S]*?<(?:xdr:)?row>(\d+)<\/(?:xdr:)?row>/);
      const embedMatch = block.match(/r:embed="([^"]+)"/);
      if (rowMatch && embedMatch) {
        const rowIdx = Number(rowMatch[1]);
        const mediaPath = rIdToTarget.get(embedMatch[1]);
        const mediaFile = mediaPath ? zip.file(mediaPath) : null;
        if (mediaFile) {
          const base64 = await mediaFile.async('base64');
          const ext = mediaPath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
          rowToDataUrl.set(rowIdx, `data:${ext};base64,${base64}`);
        }
      }
    }
  } catch {
    // Non-xlsx (e.g. csv/xls) or no embedded drawings
  }
  return rowToDataUrl;
}

/**
 * Parses an uploaded Excel/CSV file supporting both the updated 7-column layout
 * (A: EN, B: VI, D: Example VI, E: Example EN, F: Note, G: Embedded Image)
 * and the older 4-column layout.
 */
export async function parseVocabularyExcel(file) {
  const buffer = await file.arrayBuffer();
  const rowImages = file.name.toLowerCase().endsWith('.xlsx')
    ? await extractEmbeddedImagesByRow(buffer)
    : new Map();

  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  let currentUnit = 'UNIT 1';
  const parsed = [];
  const seen = new Set();

  for (let rowIdx = 0; rowIdx < rows.length; rowIdx++) {
    const row = rows[rowIdx];
    const colA = String(row[0] ?? '').trim();
    const colB = String(row[1] ?? '').trim();
    const colD = String(row[3] ?? '').trim();
    const colE = String(row[4] ?? '').trim();
    const colF = String(row[5] ?? '').trim();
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

    const key = `${currentUnit}::${word.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const existing = initialMap.get(word.toLowerCase());
    const hasNewExampleLayout = Boolean(colE);
    const example = hasNewExampleLayout
      ? colE
      : existing?.example || `Understanding "${word}" is very useful in daily business communication.`;
    const exampleVi = hasNewExampleLayout
      ? colD
      : existing?.exampleVi || `Hiểu rõ "${meaning}" rất hữu ích trong giao tiếp công việc hàng ngày.`;
    const note = cleanNote(hasNewExampleLayout ? colF : colD) || existing?.note || '';
    const unitNum = currentUnit.replace(/\D+/g, '') || '1';
    const id = existing?.id || `u${unitNum}-${slugify(word)}`;
    const embeddedImg = rowImages.get(rowIdx);

    parsed.push({
      id,
      unit: currentUnit,
      word,
      meaning,
      partOfSpeech: existing?.partOfSpeech || (word.includes(' ') ? 'noun phrase' : 'term'),
      note,
      keywords: extractKeywords(word, example, note),
      example,
      exampleVi,
      imageUrl: embeddedImg || existing?.imageUrl || null
    });
  }

  return {
    items: parsed,
    extractedImages: rowImages.size
  };
}
