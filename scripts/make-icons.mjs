// Genera los íconos PNG de la PWA desde un SVG. Uso: node scripts/make-icons.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const svg = (pad) => Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>
  <rect width="512" height="512" fill="#070b12"/>
  <rect x="${pad}" y="${pad}" width="${512 - 2 * pad}" height="${512 - 2 * pad}" rx="${(512 - 2 * pad) * 0.22}" fill="url(#g)"/>
  <path d="M256 ${pad + 70} L${512 - pad - 70} ${512 - pad - 60} H${512 - pad - 140} L256 ${pad + 190} L${pad + 140} ${512 - pad - 60} H${pad + 70} Z" fill="#070b12"/>
  <rect x="${256 - 40}" y="${512 - pad - 130}" width="80" height="26" rx="6" fill="#070b12"/>
</svg>`);

mkdirSync("public/icons", { recursive: true });
await sharp(svg(40)).resize(192).png().toFile("public/icons/icon-192.png");
await sharp(svg(40)).resize(512).png().toFile("public/icons/icon-512.png");
await sharp(svg(96)).resize(512).png().toFile("public/icons/icon-maskable-512.png");
await sharp(svg(24)).resize(180).png().toFile("public/icons/apple-touch-icon.png");
await sharp(svg(24)).resize(48).png().toFile("src/app/icon.png");
console.log("Íconos generados");
