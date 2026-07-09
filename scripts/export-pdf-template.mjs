import { access } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const htmlFile = "index44.html";
const pdfFile = "index44.pdf";
const htmlPath = path.join(projectRoot, htmlFile);
const pdfPath = path.join(projectRoot, pdfFile);

const requiredFonts = [
  "fonts/NotoSansTC-Regular.ttf",
  "fonts/NotoSansTC-Medium.ttf",
  "fonts/NotoSansTC-Bold.ttf",
  "fonts/NotoSansTC-Black.ttf",
  "fonts/IBMPlexSans-Regular.ttf",
  "fonts/IBMPlexSans-Medium.ttf",
  "fonts/IBMPlexSans-SemiBold.ttf",
  "fonts/IBMPlexSans-Bold.ttf",
];

async function assertLocalFonts() {
  const missing = [];

  for (const relativePath of requiredFonts) {
    try {
      await access(path.join(projectRoot, relativePath), constants.R_OK);
    } catch {
      missing.push(relativePath);
    }
  }

  if (missing.length > 0) {
    console.error("PDF export stopped because required local font files are missing:");
    for (const file of missing) console.error(`- ${file}`);
    console.error("");
    console.error("Place the font files in the fonts/ folder before exporting.");
    process.exitCode = 1;
    return false;
  }

  return true;
}

async function exportPdf() {
  if (!(await assertLocalFonts())) return;

  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.error("Playwright is not installed for this project.");
    console.error("Run npm install in this folder first, then run npm run export:pdf again.");
    process.exitCode = 1;
    return;
  }

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  try {
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      document.body.classList.add("printing");
      document.querySelectorAll(".slide, .reveal").forEach((element) => {
        element.style.visibility = "visible";
        element.style.opacity = "1";
        element.style.transform = "none";
      });
    });
    await page.emulateMedia({ media: "print" });
    await page.pdf({
      path: pdfPath,
      printBackground: true,
      preferCSSPageSize: true,
      width: "16in",
      height: "9in",
    });

    console.log(`Exported ${path.relative(projectRoot, pdfPath)}`);
    console.log("Next: run npm run check:pdf-fonts and verify emb=yes and uni=yes for the deck fonts.");
  } finally {
    await browser.close();
  }
}

exportPdf().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
