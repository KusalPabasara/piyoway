import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import sharp from 'sharp';

const SHEET_PATH = resolve(process.cwd(), 'prisma/content/destinations.sheet.json');
const WEB_IMAGE_DIR = resolve(process.cwd(), '../web/public/images/destinations');
const WEB_IMAGE_PREFIX = '/images/destinations';

const MAX_WIDTH = Number(process.env.DEST_IMG_MAX_WIDTH || 1280);
const WEBP_QUALITY = Number(process.env.DEST_IMG_WEBP_QUALITY || 78);
const REQUEST_TIMEOUT_MS = Number(process.env.DEST_IMG_TIMEOUT_MS || 25000);
const REFRESH = process.argv.includes('--refresh');

const isHttpUrl = (value) => /^https?:\/\//i.test(String(value || ''));
const isLocalDestinationPath = (value) => String(value || '').startsWith(`${WEB_IMAGE_PREFIX}/`);

const fileExists = async (path) => {
  try {
    await access(path, fsConstants.F_OK);
    return true;
  } catch {
    return false;
  }
};

const fetchImageBuffer = async (url) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'piyoway-image-cache/1.0 (+https://piyoway.com)',
        Accept: 'image/*,*/*;q=0.8',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('image')) {
      throw new Error(`Not an image content-type: ${contentType || 'unknown'}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } finally {
    clearTimeout(timeout);
  }
};

async function main() {
  const raw = await readFile(SHEET_PATH, 'utf8');
  const sheet = JSON.parse(raw);

  if (!Array.isArray(sheet.entries)) {
    throw new Error('Invalid sheet format: entries[] is missing');
  }

  await mkdir(WEB_IMAGE_DIR, { recursive: true });

  let downloaded = 0;
  let skipped = 0;
  let failed = 0;

  for (const entry of sheet.entries) {
    const slug = String(entry.slug || '').trim();
    const sourceImageUrl = String(entry.sourceImageUrl || '').trim();

    if (!slug || !sourceImageUrl) {
      skipped += 1;
      continue;
    }

    const targetFileName = `${slug}.webp`;
    const targetFilePath = join(WEB_IMAGE_DIR, targetFileName);
    const targetPublicPath = `${WEB_IMAGE_PREFIX}/${targetFileName}`;

    if (!REFRESH && isLocalDestinationPath(sourceImageUrl) && (await fileExists(targetFilePath))) {
      skipped += 1;
      continue;
    }

    if (!REFRESH && (await fileExists(targetFilePath))) {
      entry.sourceImageUrl = targetPublicPath;
      skipped += 1;
      continue;
    }

    if (!isHttpUrl(sourceImageUrl)) {
      failed += 1;
      console.warn(`Skipping ${slug}: invalid sourceImageUrl ${sourceImageUrl}`);
      continue;
    }

    try {
      const inputBuffer = await fetchImageBuffer(sourceImageUrl);
      await mkdir(dirname(targetFilePath), { recursive: true });
      await sharp(inputBuffer, { failOn: 'none' })
        .rotate()
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY })
        .toFile(targetFilePath);

      entry.sourceImageUrl = targetPublicPath;
      downloaded += 1;
      console.log(`Cached ${slug} -> ${targetPublicPath}`);
    } catch (error) {
      failed += 1;
      console.warn(`Failed ${slug}: ${(error && error.message) ? error.message : String(error)}`);
    }
  }

  sheet.generatedAt = new Date().toISOString();
  if (!String(sheet.source || '').includes('local webp cache')) {
    sheet.source = `${sheet.source || 'destinations'} + local webp cache`;
  }

  await writeFile(SHEET_PATH, `${JSON.stringify(sheet, null, 2)}\n`, 'utf8');

  console.log('Image cache complete');
  console.log(`- downloaded: ${downloaded}`);
  console.log(`- skipped: ${skipped}`);
  console.log(`- failed: ${failed}`);
  console.log(`- sheet: ${SHEET_PATH}`);
  console.log(`- publicDir: ${WEB_IMAGE_DIR}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
