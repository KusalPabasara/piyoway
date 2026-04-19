import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

type SheetEntry = {
  slug: string;
  title: string;
  district: string;
  categorySlug: string;
  shortDescription: string;
  sourceUrl: string;
  sourceImageUrl?: string;
  lat?: number;
  lng?: number;
};

type Sheet = {
  version: string;
  generatedAt: string;
  source: string;
  entries: SheetEntry[];
};

const ALLOWED_CATEGORIES = new Set(['heritage', 'nature', 'beach', 'experience']);

const fail = (message: string): never => {
  throw new Error(message);
};

async function main() {
  const targetPath = process.argv[2]
    ? join(process.cwd(), process.argv[2])
    : join(process.cwd(), 'prisma', 'content', 'destinations.sheet.json');

  const raw = await readFile(targetPath, 'utf8');
  const sheet = JSON.parse(raw) as Sheet;

  if (!sheet.version || !sheet.generatedAt || !Array.isArray(sheet.entries)) {
    fail('Invalid sheet header. Expected version, generatedAt, entries[]');
  }

  const slugSet = new Set<string>();
  const errors: string[] = [];

  sheet.entries.forEach((entry, index) => {
    const prefix = `entries[${index}]`;
    if (!entry.slug) errors.push(`${prefix}.slug is required`);
    if (!entry.title) errors.push(`${prefix}.title is required`);
    if (!entry.district) errors.push(`${prefix}.district is required`);
    if (!entry.shortDescription) errors.push(`${prefix}.shortDescription is required`);
    if (!entry.sourceUrl || !/^https?:\/\//.test(entry.sourceUrl)) {
      errors.push(`${prefix}.sourceUrl must be an absolute URL`);
    }
    if (entry.sourceImageUrl != null && entry.sourceImageUrl.trim() !== '') {
      const value = entry.sourceImageUrl.trim();
      const isAbsoluteUrl = /^https?:\/\//.test(value);
      const isLocalPath = value.startsWith('/');
      if (!isAbsoluteUrl && !isLocalPath) {
        errors.push(`${prefix}.sourceImageUrl must be an absolute URL or a local /path when provided`);
      }
    }
    if (!entry.categorySlug || !ALLOWED_CATEGORIES.has(entry.categorySlug)) {
      errors.push(`${prefix}.categorySlug must be one of: ${Array.from(ALLOWED_CATEGORIES).join(', ')}`);
    }
    if (typeof entry.lat === 'number' && (entry.lat < -90 || entry.lat > 90)) {
      errors.push(`${prefix}.lat out of range`);
    }
    if (typeof entry.lng === 'number' && (entry.lng < -180 || entry.lng > 180)) {
      errors.push(`${prefix}.lng out of range`);
    }
    if (slugSet.has(entry.slug)) {
      errors.push(`${prefix}.slug duplicated: ${entry.slug}`);
    }
    slugSet.add(entry.slug);
  });

  if (errors.length) {
    console.error(`Validation failed with ${errors.length} error(s):`);
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log(`Validation passed: ${sheet.entries.length} entries in ${targetPath}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
