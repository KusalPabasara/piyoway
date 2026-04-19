import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PriceLevel, PrismaClient, PublishStatus } from '@prisma/client';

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

const prisma = new PrismaClient();

const parseFlags = () => {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const fileArg = args.find((arg) => arg.startsWith('--file='));
  const regionArg = args.find((arg) => arg.startsWith('--region='));

  return {
    apply,
    file: fileArg ? fileArg.replace('--file=', '') : 'prisma/content/destinations.sheet.json',
    regionSlug: regionArg ? regionArg.replace('--region=', '') : 'sri-lanka',
  };
};

const ensureRegion = async (regionSlug: string) => {
  const existing = await prisma.region.findUnique({ where: { slug: regionSlug } });
  if (existing) return existing;

  return prisma.region.create({
    data: {
      slug: regionSlug,
      name: regionSlug
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' '),
      description: 'Imported via destination sync pipeline',
      status: PublishStatus.PUBLISHED,
    },
  });
};

const ensureCategory = async (slug: string) => {
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) return existing;
  return prisma.category.create({ data: { slug, name: slug.charAt(0).toUpperCase() + slug.slice(1) } });
};

async function main() {
  const { apply, file, regionSlug } = parseFlags();
  const filePath = join(process.cwd(), file);

  const raw = await readFile(filePath, 'utf8');
  const sheet = JSON.parse(raw) as Sheet;

  const region = await ensureRegion(regionSlug);

  let creates = 0;
  let updates = 0;
  const desiredIds = new Set<string>();

  for (const entry of sheet.entries) {
    const id = `sheet_${entry.slug}`;
    desiredIds.add(id);
    const category = await ensureCategory(entry.categorySlug);
    const existing = await prisma.pOI.findUnique({ where: { id } });
    const normalizedSourceImageUrl = entry.sourceImageUrl?.trim();
    const images = normalizedSourceImageUrl ? [normalizedSourceImageUrl] : [];

    const sharedFields = {
      regionId: region.id,
      categoryId: category.id,
      title: entry.title,
      subtitle: entry.district,
      shortDesc: entry.shortDescription,
      shortDescription: entry.shortDescription,
      description: `${entry.shortDescription}\n\nSource: ${entry.sourceUrl}`,
      longDescription: `${entry.shortDescription}\n\nSource: ${entry.sourceUrl}`,
      district: entry.district,
      location: `${entry.district}, Sri Lanka`,
      lat: typeof entry.lat === 'number' ? entry.lat : null,
      lng: typeof entry.lng === 'number' ? entry.lng : null,
      images,
      priceLevel: PriceLevel.LOW,
      durationMin: 120,
      duration: '2-3 Hours',
      price: 'Varies',
      status: PublishStatus.PUBLISHED,
    };

    const createData = {
      id,
      ...sharedFields,
    };

    const updateData = {
      ...sharedFields,
      tags: {
        deleteMany: {},
      },
    };

    if (!existing) {
      creates += 1;
      if (apply) {
        await prisma.pOI.create({
          data: createData,
        });
      }
      continue;
    }

    updates += 1;
    if (apply) {
      await prisma.pOI.update({
        where: { id },
        data: updateData,
      });
    }
  }

  const staleGeneratedPois = await prisma.pOI.findMany({
    where: {
      id: { startsWith: 'sheet_' },
      NOT: { id: { in: Array.from(desiredIds) } },
    },
    select: { id: true, title: true },
  });

  if (apply && staleGeneratedPois.length > 0) {
    await prisma.pOI.deleteMany({
      where: {
        id: { in: staleGeneratedPois.map((poi) => poi.id) },
      },
    });
  }

  const mode = apply ? 'APPLY' : 'DRY-RUN';
  console.log(`[${mode}] Destination sync complete`);
  console.log(`- version: ${sheet.version}`);
  console.log(`- entries: ${sheet.entries.length}`);
  console.log(`- creates: ${creates}`);
  console.log(`- updates: ${updates}`);
  console.log(`- staleGeneratedPois: ${staleGeneratedPois.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
