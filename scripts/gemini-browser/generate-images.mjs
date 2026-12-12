import { vocabUnit1to3 } from '../../src/data/vocabUnit1to3.js';
import { vocabUnit4to6 } from '../../src/data/vocabUnit4to6.js';
import { launchClonedChrome, loadManifest, generateImageInGemini } from './shared.mjs';

const ALL_VOCAB = [...vocabUnit1to3, ...vocabUnit4to6];

function parseArgs(argv) {
  const args = { unit: null, limit: 5, word: null, force: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--unit' && argv[i + 1]) args.unit = argv[++i].toUpperCase();
    else if (k === '--limit' && argv[i + 1]) args.limit = Number(argv[++i]);
    else if (k === '--word' && argv[i + 1]) args.word = argv[++i].toLowerCase();
    else if (k === '--force') args.force = true;
  }
  return args;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const manifest = loadManifest();

  let targets = ALL_VOCAB.filter((item) => {
    if (opts.unit && item.unit !== opts.unit) return false;
    if (opts.word && !item.word.toLowerCase().includes(opts.word)) return false;
    if (!opts.force && manifest.images[item.id]) return false;
    return true;
  });

  if (opts.limit > 0) {
    targets = targets.slice(0, opts.limit);
  }

  if (targets.length === 0) {
    console.log('Khong co tu vung nao can tao anh (tat ca da co anh hoac khong khop bo loc).');
    return;
  }

  console.log(`Bat dau tao ${targets.length} hinh anh minh hoa bang Cloned Chrome Gemini...`);
  const context = await launchClonedChrome();
  const page = context.pages()[0] || (await context.newPage());

  let success = 0;
  for (let i = 0; i < targets.length; i++) {
    const item = targets[i];
    console.log(`[${i + 1}/${targets.length}] Dang tao anh cho: "${item.word}" (${item.unit})...`);
    try {
      const res = await generateImageInGemini(page, item);
      console.log(`  -> Da luu: ${res.imageUrl}`);
      success++;
    } catch (err) {
      console.error(`  -> Loi voi "${item.word}": ${err.message}`);
    }
    await page.waitForTimeout(2500);
  }

  await context.close();
  console.log(`\nHoan tat! Da tao thanh cong ${success}/${targets.length} anh.`);
}

main().catch((err) => {
  console.error('Loi chay script tao anh:', err.message);
  process.exit(1);
});
