// Genera los íconos PNG de la PWA con el isotipo "doble ruta". Uso: node scripts/make-icons.mjs
// Si tenés el isotipo oficial en SVG, reemplazá la función `mark` por su contenido.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const mark = (scale) => `
  <g transform="translate(256 256) scale(${scale}) translate(-24 -24)">
    <path d="M13 38c0-11 9-15 9-28" stroke="#FDFDFD" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    <path d="M25 38c0-11 9-15 9-28" stroke="#FF8F15" stroke-width="4.5" stroke-linecap="round" fill="none"/>
  </g>`;
const svg = (scale, bg = "#262422") =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${bg}"/>${mark(scale)}</svg>`);

mkdirSync("public/icons", { recursive: true });
await sharp(svg(9)).resize(192).png().toFile("public/icons/icon-192.png");
await sharp(svg(9)).resize(512).png().toFile("public/icons/icon-512.png");
await sharp(svg(6.5)).resize(512).png().toFile("public/icons/icon-maskable-512.png");
await sharp(svg(9)).resize(180).png().toFile("public/icons/apple-touch-icon.png");
await sharp(svg(10)).resize(48).png().toFile("src/app/icon.png");
console.log("Íconos generados");
