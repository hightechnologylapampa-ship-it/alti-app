// Genera los íconos PNG de la PWA con el isotipo oficial (public/brand/isotipo.svg).
// Uso: node scripts/make-icons.mjs
import sharp from "sharp";
import { mkdirSync, readFileSync } from "node:fs";

const iso = readFileSync("public/brand/isotipo.svg", "utf8").match(/<g[\s\S]*<\/g>/)[0];
// Isotipo centrado sobre fondo Black; `size` = ancho del isotipo sobre un lienzo de 512.
const svg = (size, bg = "#000000") => {
  const s = size / 243.77;
  const x = (512 - 243.77 * s) / 2;
  const y = (512 - 185.84 * s) / 2;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${bg}"/><g transform="translate(${x} ${y}) scale(${s})">${iso}</g></svg>`
  );
};

mkdirSync("public/icons", { recursive: true });
await sharp(svg(330)).resize(192).png().toFile("public/icons/icon-192.png");
await sharp(svg(330)).resize(512).png().toFile("public/icons/icon-512.png");
await sharp(svg(250)).resize(512).png().toFile("public/icons/icon-maskable-512.png");
await sharp(svg(330)).resize(180).png().toFile("public/icons/apple-touch-icon.png");
await sharp(svg(400)).resize(48).png().toFile("src/app/icon.png");
console.log("Íconos generados");
