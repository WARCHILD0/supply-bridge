import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const names = ["01-problem", "02-need", "03-fulfil", "04-escrow", "05-impact"];
const sourceDirectory = resolve("video");
const targetDirectory = resolve("video/renders");

await mkdir(targetDirectory, { recursive: true });
await Promise.all(names.map((name) =>
  sharp(resolve(sourceDirectory, `slide-${name}.svg`))
    .png({ compressionLevel: 9, palette: true })
    .toFile(resolve(targetDirectory, `slide-${name}.png`)),
));
