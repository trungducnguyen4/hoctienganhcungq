import * as XLSX from 'xlsx';
import { INITIAL_VOCABULARY } from '../data/vocabulary';

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const initialMap = new Map(
  INITIAL_VOCABULARY.map((item) => [item.word.toLowerCase().trim(), item])
);

/**
 * Parse an uploaded Excel/CSV file matching the user's vocabulary sheet structure:
 * - Header rows like "UNIT 1", "UNIT 2", ...
 * - Col A (0): English term (fallback Col W / index 22)
 * - Col B (1): Vietnamese meaning (fallback Col X / index 23)
 * - Col D (3): Note / keyword hint
 */
export async function parseVocabularyExcel(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  let currentUnit = 'UNIT 1';
  const parsed = [];
  const seen = new Set();

  for (const row of rows) {
    const colA = String(row[0] ?? '').trim();
    const colB = String(row[1] ?? '').trim();
    const colD = String(row[3] ?? '').trim();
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
    if (existing) {
      parsed.push({
        ...existing,
        unit: currentUnit,
        meaning: meaning || existing.meaning,
        note: colD && colD !== '0' && colD !== '.' ? colD : existing.note
      });
    } else {
      const unitSlug = currentUnit.toLowerCase().replace(/\s+/g, '');
      const cleanNote = colD && colD !== '0' && colD !== '.' ? colD : '';
      const extraKeywords = cleanNote
        ? cleanNote
            .split(/[,;/–-]/)
            .map((s) => s.trim())
            .filter((s) => s.length > 2 && s.length < 32)
            .slice(0, 2)
        : [];

      const exampleText = `In modern business, understanding "${word}" is essential for clear communication and decision-making.`;
      parsed.push({
        id: `${unitSlug}-${slugify(word)}`,
        unit: currentUnit,
        word,
        meaning,
        partOfSpeech: word.includes(' ') ? 'phrase' : 'term',
        note: cleanNote,
        keywords: [word, ...extraKeywords],
        example: exampleText,
        exampleVi: `Trong kinh doanh hiện đại, hiểu rõ "${meaning}" là điều thiết yếu để giao tiếp và ra quyết định chính xác.`,
        imagePrompt: `Illustrate the scene described in this example sentence: "${exampleText}"`
      });
    }
  }

  return parsed;
}
