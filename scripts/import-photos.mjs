// Copies photos from a WordPress backup into public/images, using scripts/photos.json.
// Usage: node scripts/import-photos.mjs /path/to/backup/wp-content/uploads
// Files already in public/images are left alone. Pages show a placeholder until a photo exists.
import { readFile, copyFile, mkdir, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const uploads = process.argv[2];
if (!uploads) { console.error('Usage: node scripts/import-photos.mjs <wp-content/uploads folder>'); process.exit(1); }
const list = JSON.parse(await readFile(new URL('./photos.json', import.meta.url), 'utf8'));
let copied = 0;
const missing = [];
for (const { upload, dest } of list) {
  try { await access(dest); continue; } catch {}
  try {
    await mkdir(dirname(dest), { recursive: true });
    await copyFile(join(uploads, upload), dest);
    copied++;
  } catch { missing.push(upload); }
}
console.log(`Copied ${copied} photos.${missing.length ? ` Not found in backup: ${missing.join(', ')}` : ''}`);
