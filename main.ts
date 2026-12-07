// News-image entry for make.fun's "Sum up 7 December's world news in one
// image" bounty (news-image-20261207), Node 22, standard library only.
//
// The front page is entry.png beside this file: a broadsheet drawn from
// scratch in this session (PIL) from reporting verified on 7 December
// 2026 — lead: two Ebola supply drivers killed in an armed attack in
// eastern Congo, as fighting derails the response to the worst outbreak
// on record; a Houthi drone hits Riyadh's Faisaliah Tower; Israel kills
// Hamas military chief Nafiz Subaih in Gaza. Plus the Nigeria toll rising
// to 80, Lula's surgery and Bolsonaro's return home, Meta blocking 1.5
// million teen accounts, and an "also today" strip.
// The program copies that one image to /output/entry.png, checks it
// against the gate's limits first so a bad picture fails loudly here,
// and confirms the copy is byte-for-byte the source, because the grader
// runs the program twice and both runs must write the same bytes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const IMAGE = 'entry.png';
const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = new URL(`./${IMAGE}`, import.meta.url);
const target = join(outDir, IMAGE);

const sourceBytes = readFileSync(source);
const size = readSize(sourceBytes);
const faults = gateFaults(sourceBytes, size);
if (faults.length > 0) {
  for (const fault of faults) console.error(fault);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

const writtenBytes = readFileSync(target);
if (!writtenBytes.equals(sourceBytes)) {
  console.error(`mismatch: ${target} is not byte-for-byte ${IMAGE}`);
  process.exit(1);
}
console.log(`wrote ${target} (${writtenBytes.length.toLocaleString('en-US')} bytes, ${size?.width}x${size?.height})`);

/** Every gate limit the picture in `bytes` breaks, one line each. */
function gateFaults(bytes: Buffer, size: { width: number; height: number } | null): string[] {
  const faults: string[] = [];
  if (bytes.length > MAX_BYTES) {
    faults.push(
      `too big: ${IMAGE} is ${bytes.length.toLocaleString('en-US')} bytes (max ${MAX_BYTES.toLocaleString('en-US')})`,
    );
  }
  if (size === null) {
    faults.push(`not a picture: ${IMAGE} is neither a PNG nor a JPEG`);
  } else if (size.width > MAX_SIDE || size.height > MAX_SIDE) {
    faults.push(`too wide: ${IMAGE} is ${size.width}x${size.height} (max ${MAX_SIDE}x${MAX_SIDE})`);
  }
  return faults;
}

/** Width and height from a PNG's IHDR or a JPEG's first frame header. */
function readSize(b: Buffer): { width: number; height: number } | null {
  const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && pngMagic.every((v, i) => b[i] === v)) {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  let at = 2;
  while (at + 9 < b.length) {
    if (b[at] !== 0xff) return null;
    const marker = b[at + 1];
    if (marker === 0xd9 || marker === 0xda) return null;
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: b.readUInt16BE(at + 5), width: b.readUInt16BE(at + 7) };
    }
    at += 2 + b.readUInt16BE(at + 2);
  }
  return null;
}
