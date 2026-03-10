/**
 * Upload all POI images to Cloudinary and output the URL mapping.
 * Run: node scripts/upload-images.js
 */
const cloudinary = require('cloudinary').v2;
const path = require('path');
const fs = require('fs');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dfpz2s0rk',
  api_key: process.env.CLOUDINARY_API_KEY || '594267929632271',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'mLQF_tG2Nj37CQs988fetPgcPX8',
});

const WEB_PUBLIC = path.resolve(__dirname, '../../web/public');

// POI ID → local file path (relative to public/)
const POI_IMAGE_MAP = {
  'galle-fort': 'images/attractions/Galle_Fort.webp',
  'unawatuna-beach': 'images/attractions/Unawatuna_Beach.webp',
  'jungle-beach': 'images/attractions/jungle_beach.webp',
  'peace-pagoda': 'images/attractions/peace_pagoda.webp',
  'maritime-museum': 'images/attractions/Maritime_Museum.webp',
  'rumassala-hill': 'images/attractions/rumathsala.webp',
  'sea-turtle-hatchery': 'images/attractions/Koggala_Sea_Turtle.webp',
  'galle-lighthouse': 'images/attractions/galle_lighthouse.webp',
  'moon-bastion': 'images/attractions/galleport.webp',
  'hikkaduwa-coral': 'images/attractions/Coral_Reef.webp',
  'mirissa-whale-watching': 'images/experiences/Whale_watching.webp',
  'mirissa-beach': 'images/attractions/Mirissa_beach.webp',
  'weligama-bay': 'images/attractions/Weligama_bay.webp',
  'koggala-stilt-fishermen': 'images/experiences/stilt_fishing.webp',
  'handunugoda-tea': 'images/attractions/Tea_estate.webp',
  'sinharaja-rainforest': 'images/home/Elephants.webp',
  'ahangama-surf': 'images/home/beach.webp',
  'galle-food-walk': 'images/experiences/Cooking_class.webp',
  'dalawella-beach-swing': 'images/home/beach.webp',
  'yala-park': 'images/experiences/leopard_safari.webp',
  'sigiriya': 'images/home/Sigiriya.webp',
  'ella-train': 'images/experiences/train.webp',
  'nine-arch-bridge': 'images/home/train.webp',
  'kandy-temple': 'images/home/temple.webp',
  'dambulla-cave': 'images/attractions/polonaruwa.webp',
  'galle-dutch-hospital': 'images/attractions/Dutch_hospital.webp',
  'koggala-beach': 'images/attractions/Koggala_beach.webp',
};

async function uploadAll() {
  const results = {};
  const entries = Object.entries(POI_IMAGE_MAP);

  console.log(`Uploading ${entries.length} images to Cloudinary...\n`);

  for (const [poiId, relPath] of entries) {
    const localPath = path.join(WEB_PUBLIC, relPath);

    if (!fs.existsSync(localPath)) {
      console.log(`  SKIP  ${poiId} — file not found: ${relPath}`);
      continue;
    }

    try {
      const result = await cloudinary.uploader.upload(localPath, {
        folder: 'piyoway/pois',
        public_id: poiId,
        overwrite: true,
        resource_type: 'image',
        format: 'webp',
        transformation: [
          { quality: 'auto', fetch_format: 'webp', width: 1200, crop: 'limit' },
        ],
      });
      results[poiId] = result.secure_url;
      console.log(`  OK    ${poiId} → ${result.secure_url}`);
    } catch (err) {
      console.error(`  FAIL  ${poiId} — ${err.message}`);
    }
  }

  // Write mapping JSON for reference
  const outPath = path.join(__dirname, 'cloudinary-urls.json');
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`\nDone! URL mapping saved to ${outPath}`);
  console.log(`Total uploaded: ${Object.keys(results).length}/${entries.length}`);

  return results;
}

uploadAll().catch(console.error);
