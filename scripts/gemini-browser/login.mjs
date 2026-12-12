import { launchClonedChrome, PROFILE_DIR } from './shared.mjs';

async function main() {
  console.log('====================================================');
  console.log('  CLONED CHROME BROWSER — DANG NHAP GEMINI');
  console.log('====================================================');
  console.log(`Profile luu tai: ${PROFILE_DIR}`);
  console.log('1. Dang mo cua so Chrome rieng vao https://gemini.google.com/app');
  console.log('2. Hay dang nhap tai khoan Google cua ban tren cua so nay.');
  console.log('3. Sau khi vao duoc man hinh chat Gemini, dong cua so Chrome de luu phien.');
  console.log('====================================================\n');

  const context = await launchClonedChrome();
  const page = context.pages()[0] || (await context.newPage());
  await page.goto('https://gemini.google.com/app', { waitUntil: 'domcontentloaded' });

  await new Promise((resolve) => {
    context.on('close', resolve);
  });

  console.log('Da luu phien dang nhap thanh cong! Ban co the chay "npm run gemini:generate" hoac "npm run gemini:server".');
}

main().catch((err) => {
  console.error('Loi khoi chay Cloned Chrome:', err.message);
  process.exit(1);
});
