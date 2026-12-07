// Front-page delivery for the 7 December 2026 news image.
// The image is the entry; this program only carries it to /output,
// checks it against the competition's gate, and proves the copy
// is byte-for-byte the file in this directory.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ONE_MIB = 1024 * 1024;
const MAX_PIXELS = 1024;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8];

function die(reason: string): never {
  console.error(`main.ts: ${reason}`);
  process.exit(1);
}

function pngDimensions(image: Buffer): { width: number; height: number } {
  // After the 8-byte signature, the IHDR chunk holds the width at
  // bytes 16..19 and the height at bytes 20..23, both big-endian.
  if (image.length < 24) die("PNG is too short to hold an IHDR chunk");
  if (image.toString("ascii", 12, 16) !== "IHDR") die("first PNG chunk is not IHDR");
  // A whole PNG ends with the IEND chunk: a zero length, the four
  // letters IEND, and its checksum.
  const tail = image.subarray(image.length - 12);
  if (tail.readUInt32BE(0) !== 0 || tail.toString("ascii", 4, 8) !== "IEND") {
    die("PNG does not end with an IEND chunk");
  }
  return { width: image.readUInt32BE(16), height: image.readUInt32BE(20) };
}

function jpegDimensions(image: Buffer): { width: number; height: number } {
  // Walk the markers after SOI until a start-of-frame marker carries
  // the size: precision (1 byte), height (2), width (2).
  let cursor = 2;
  while (cursor + 9 <= image.length) {
    if (image[cursor] !== 0xff) die("JPEG marker does not start with 0xFF");
    const marker = image[cursor + 1];
    if (marker === 0x01 || marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7)) {
      cursor += 2;
      continue;
    }
    const segment = image.readUInt16BE(cursor + 2);
    if (segment < 2) die("JPEG segment length is invalid");
    const isFrame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isFrame) {
      return { width: image.readUInt16BE(cursor + 7), height: image.readUInt16BE(cursor + 5) };
    }
    cursor += 2 + segment;
  }
  die("JPEG has no start-of-frame marker");
}

function dimensionsOf(image: Buffer): { width: number; height: number; kind: string } {
  const looksPng = PNG_MAGIC.every((byte, i) => image[i] === byte);
  if (looksPng) return { ...pngDimensions(image), kind: "PNG" };
  const looksJpeg = JPEG_MAGIC.every((byte, i) => image[i] === byte);
  if (looksJpeg) return { ...jpegDimensions(image), kind: "JPEG" };
  die("image is neither a PNG nor a JPEG");
}

function main(): void {
  const folder = dirname(fileURLToPath(import.meta.url));
  const source = join(folder, "entry.png");
  if (!existsSync(source)) die(`cannot find ${source}`);
  const image = readFileSync(source);
  if (image.length === 0) die("entry.png is empty");
  if (image.length > ONE_MIB) die(`entry.png is ${image.length} bytes, over the 1 MiB limit`);
  const { width, height, kind } = dimensionsOf(image);
  if (width > MAX_PIXELS || height > MAX_PIXELS) {
    die(`image is ${width}x${height}, over the 1024x1024 limit`);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.png");
  writeFileSync(target, image);
  const copied = readFileSync(target);
  if (!copied.equals(image)) die("copied file differs from entry.png");
  console.log(`wrote ${target}: ${copied.length} bytes, ${kind} ${width}x${height}`);
}

main();
