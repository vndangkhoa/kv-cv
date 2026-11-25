#!/usr/bin/env node
/**
 * Strip all EXIF, IPTC, XMP, ICC, and AI generation metadata from every
 * portfolio image using the exact Stripper (vndangkhoa/stripper) pipeline:
 * sharp(input, { animated: false }).rotate().flatten({ background: '#ffffff' }).jpeg(...)
 * without preserving metadata.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMG_DIR = path.resolve(__dirname, '..', 'assets', 'images');

async function main() {
  const entries = (await fs.readdir(IMG_DIR)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
  if (entries.length === 0) {
    throw new Error(`No images found in ${IMG_DIR}`);
  }

  let totalBytes = 0;
  for (const name of entries) {
    const filePath = path.join(IMG_DIR, name);
    const raw = await fs.readFile(filePath);
    const cleaned = await sharp(raw, { animated: false })
      .rotate()
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 89, mozjpeg: true })
      .toBuffer();

    await fs.writeFile(filePath, cleaned);

    const meta = await sharp(cleaned).metadata();
    const leaked = ['exif', 'icc', 'iptc', 'xmp'].filter((k) => meta[k] !== undefined);
    if (leaked.length > 0) {
      throw new Error(`Metadata remained in ${name}: ${leaked.join(', ')}`);
    }
    totalBytes += cleaned.length;
    console.log(`[stripper] ${name.padEnd(26)} ${meta.width}x${meta.height} clean (${(cleaned.length / 1024).toFixed(1)} KB)`);
  }

  console.log(`\n[stripper] Verified 0 residual EXIF/ICC/IPTC/XMP tags across ${entries.length} images (${(totalBytes / (1024 * 1024)).toFixed(2)} MB).`);
}

main().catch((err) => {
  console.error('[stripper] Failed:', err.message);
  process.exit(1);
});
