#!/usr/bin/env node
/**
 * Direct API call into md-to-pdf — bypasses the CLI's Listr renderer,
 * which can silently swallow output when stdout isn't a TTY.
 *
 * Usage:   node build-pdf.js
 * Env:     PUPPETEER_EXECUTABLE_PATH=/path/to/Chromium  node build-pdf.js
 */

const path = require('path');
const { mdToPdf } = require('md-to-pdf');
const { closeBrowser } = require('md-to-pdf/dist/lib/generate-output');

const DOCS_DIR = __dirname;
const INPUT = path.join(DOCS_DIR, '_build', 'Nexora-rendered.md');
const OUTPUT = path.join(DOCS_DIR, 'Nexora-Commerce-Project-Submission.pdf');
const STYLESHEET = path.join(DOCS_DIR, 'pdf-styles.css');

const BRAVE = '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const fs = require('fs');

function pickBrowser () {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) return process.env.PUPPETEER_EXECUTABLE_PATH;
  if (fs.existsSync(BRAVE)) return BRAVE;
  if (fs.existsSync(CHROME)) return CHROME;
  return undefined;
}

async function main () {
  const executablePath = pickBrowser();
  console.log('› input       :', INPUT);
  console.log('› output      :', OUTPUT);
  console.log('› stylesheet  :', STYLESHEET);
  console.log('› chromium    :', executablePath || '(puppeteer default)');
  console.log();

  console.time('md-to-pdf');

  const pdf = await mdToPdf(
    { path: INPUT },
    {
      dest: OUTPUT,
      stylesheet: [STYLESHEET],
      pdf_options: {
        format: 'A4',
        margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: `
          <div style="font-size:8pt;color:#6b7280;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;width:100%;padding:0 15mm;display:flex;justify-content:space-between;align-items:center;">
            <span>Nexora Commerce &middot; Project Submission Document</span>
            <span>v1.0</span>
          </div>`,
        footerTemplate: `
          <div style="font-size:8pt;color:#6b7280;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;width:100%;text-align:center;">
            Page <span class="pageNumber"></span> of <span class="totalPages"></span>
          </div>`,
        preferCSSPageSize: true,
      },
      launch_options: {
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        ...(executablePath ? { executablePath } : {}),
      },
    },
  );

  console.timeEnd('md-to-pdf');

  if (!pdf) {
    throw new Error('md-to-pdf returned no output');
  }
  console.log('\n✅  wrote', pdf.filename);
}

main()
  .catch((err) => {
    console.error('\n❌  PDF build failed:\n', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    try { await closeBrowser(); } catch (_) {}
  });
