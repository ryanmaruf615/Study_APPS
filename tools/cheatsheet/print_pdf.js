// Prints the cheat-sheet pages to PDF (called by tools/build_cheatsheet.py). Needs playwright + its Chromium.
// All folded answers are opened first, so the PDF contains every answer.
const { chromium } = require('playwright');
(async () => {
  const job = JSON.parse(process.argv[2]);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const p of job.pages) {
    await page.goto('file://' + p.file, { waitUntil: 'load' });
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    await page.pdf({
      path: p.pdf, format: 'A4', printBackground: true, preferCSSPageSize: true,
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;font:8px sans-serif;color:#777;text-align:center"><span class="title"></span> · page <span class="pageNumber"></span>/<span class="totalPages"></span></div>',
    });
    console.log('pdf', p.pdf.split('/').pop());
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
