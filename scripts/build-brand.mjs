import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const source = new URL('../assets-source/brand/', import.meta.url);
const output = new URL('../public/', import.meta.url);
const brand = new URL('brand/', output);
const thumbnails = new URL('../assets-source/sprites/thumbnails/', import.meta.url);
await mkdir(brand, { recursive: true });

const mark = await readFile(new URL('mark.svg', source));
const logo = await readFile(new URL('logo.svg', source));
const ogLayout = await readFile(new URL('og-layout.svg', source));
await Promise.all([
  writeFile(new URL('favicon.svg', output), mark),
  writeFile(new URL('logo-icon.svg', brand), mark),
  writeFile(new URL('logo.svg', brand), logo),
  writeFile(new URL('logo-dark.svg', brand), logo.toString().replaceAll('#5623ad', '#e5ceff').replaceAll('#237044', '#8be3a9')),
]);

const iconSpecs = [
  { file: 'favicon-16x16.png', size: 16, opaque: false },
  { file: 'favicon-32x32.png', size: 32, opaque: false },
  { file: 'apple-touch-icon.png', size: 180, opaque: true },
  { file: 'icon-192.png', size: 192, opaque: true },
  { file: 'icon-512.png', size: 512, opaque: true },
];
const icons = await Promise.all(iconSpecs.map(async ({ file, size, opaque }) => {
  let image = sharp(mark, { density: Math.max(72, size / 128 * 72) }).resize(size, size);
  if (opaque) image = image.flatten({ background: '#fcf6f3' });
  const buffer = await image.png({ compressionLevel: 9, palette: size <= 32 }).toBuffer();
  await writeFile(new URL(file, output), buffer);
  return { size, buffer };
}));

// ICO supports PNG-compressed images. Include both small icon sizes in its directory.
const smallIcons = icons.slice(0, 2);
const directory = Buffer.alloc(6 + smallIcons.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(smallIcons.length, 4);
let offset = directory.length;
for (const [index, { size, buffer }] of smallIcons.entries()) {
  const entry = 6 + index * 16;
  directory[entry] = size;
  directory[entry + 1] = size;
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(buffer.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += buffer.length;
}
await writeFile(new URL('favicon.ico', output), Buffer.concat([directory, ...smallIcons.map(icon => icon.buffer)]));

const previewItems = [
  { name: 'memory-cards', left: 660, top: 158 },
  { name: 'pattern', left: 922, top: 158 },
  { name: 'quick-math', left: 660, top: 328 },
  { name: 'reaction', left: 922, top: 328 },
];
const width = 224, height = 112;
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="14" fill="white"/></svg>`);
const illustrations = await Promise.all(previewItems.map(async ({ name, left, top }) => ({
  input: await sharp(await readFile(new URL(name + '.png', thumbnails))).resize(width, height)
    .composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer(),
  left, top,
})));
const logoImage = await sharp(logo, { density: 144 }).resize({ width: 355 }).png().toBuffer();
await sharp(ogLayout).composite([{ input: logoImage, left: 56, top: 54 }, ...illustrations])
  .png({ compressionLevel: 9, palette: true, quality: 95, colours: 256 })
  .toFile(fileURLToPath(new URL('og-image.png', output)));

console.info('BrainGarden brand assets generated.');
