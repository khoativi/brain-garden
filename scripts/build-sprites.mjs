import { readdir, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const source = new URL('../assets-source/sprites/', import.meta.url);
const output = new URL('../public/assets/sprites/', import.meta.url);
const padding = 4;
const pixelRatio = 2;
const defaultTile = 192;
const maxColumns = 8;
const maxFrames = 64;
const groups = (await readdir(source, { withFileTypes: true })).filter(entry => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name));
await mkdir(output, { recursive: true });
const index = { version: 1, atlases: {} };

for (const group of groups) {
  const dir = new URL(`${group.name}/`, source);
  const files = (await readdir(dir)).filter(name => /\.(png|webp|svg)$/i.test(name)).sort();
  if (!files.length) continue;
  if (files.length > maxFrames) throw new Error(`Split atlas ${group.name}: limit is ${maxFrames} frames`);
  const tileWidth = group.name === 'thumbnails' ? 512 : group.name === 'common' ? 256 : defaultTile;
  const tileHeight = group.name === 'thumbnails' ? 256 : tileWidth;
  const columns = Math.min(maxColumns, Math.ceil(Math.sqrt(files.length)));
  const rows = Math.ceil(files.length / columns);
  const strideX = tileWidth + padding * 2;
  const strideY = tileHeight + padding * 2;
  const width = columns * strideX;
  const height = rows * strideY;
  const frames = {};
  const layers = [];
  for (const [i, file] of files.entries()) {
    const id = file.replace(/\.[^.]+$/, '');
    if (Object.hasOwn(frames, id)) throw new Error(`Duplicate sprite: ${group.name}/${id}`);
    const x = i % columns * strideX + padding;
    const y = Math.floor(i / columns) * strideY + padding;
    const { data, info } = await sharp(fileURLToPath(new URL(file, dir)))
      .resize(tileWidth, tileHeight, { fit: 'inside' }).ensureAlpha().png().toBuffer({ resolveWithObject: true });
    frames[id] = { x, y, w: info.width, h: info.height };
    layers.push({ input: data, left: x, top: y });
  }
  const buffer = await sharp({ create: { width, height, channels: 4, background: '#00000000' } })
    .composite(layers).webp({ quality: 90, alphaQuality: 100 }).toBuffer();
  const hash = createHash('sha256').update(buffer).digest('hex').slice(0, 12);
  const image = `${group.name}.${hash}.webp`;
  const manifest = { version: 1, id: group.name, image, width, height, pixelRatio, frames };
  const manifestName = `${group.name}.${hash}.json`;
  await writeFile(new URL(image, output), buffer);
  await writeFile(new URL(manifestName, output), JSON.stringify(manifest, null, 2) + '\n');
  index.atlases[group.name] = manifestName;
}
await writeFile(new URL('index.json', output), JSON.stringify(index, null, 2) + '\n');
