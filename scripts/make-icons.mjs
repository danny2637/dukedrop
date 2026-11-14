// Generates the PWA PNG icons (pixel paw on JMU purple) with no dependencies.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const PAW = [
  '................',
  '................',
  '.....yy..yy.....',
  '....yyyy.yyyy...',
  '..yy.yyy.yyy.yy.',
  '.yyyy.yy..y.yyyy',
  '.yyyy.......yyyy',
  '..yy..yyyy...yy.',
  '.....yyyyyy.....',
  '....yyyyyyyy....',
  '....yyyyyyyy....',
  '....yyyy.yyy....',
  '.....yy...y.....',
  '................',
  '................',
  '................',
];

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, padFrac) {
  const bg = [0x45, 0x00, 0x84], fg = [0xe8, 0xb0, 0x4b];
  const pad = Math.round(size * padFrac);
  const cell = (size - pad * 2) / 16;
  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = [0];
    for (let x = 0; x < size; x++) {
      const gx = Math.floor((x - pad) / cell), gy = Math.floor((y - pad) / cell);
      const on = gx >= 0 && gy >= 0 && gx < 16 && gy < 16 && PAW[gy][gx] === 'y';
      row.push(...(on ? fg : bg), 255);
    }
    rows.push(Buffer.from(row));
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
writeFileSync('public/icons/icon-192.png', png(192, 0.12));
writeFileSync('public/icons/icon-512.png', png(512, 0.12));
writeFileSync('public/icons/maskable-512.png', png(512, 0.22));
console.log('icons written');
