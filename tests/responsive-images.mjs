// Optimise delivery only. Preserve the supplied composition and full-size masters.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("public/sizes", { recursive: true });
for (const [asset, widths, quality] of [
  ["teacher", [400, 640, 900, 1200], 86],
  ["lake", [960], 76],
  ["lily", [360, 640], 83],
  ["pictures", [900], 83],
  ["puzzle", [480], 84],
])
  for (const width of widths) {
    const file = "public/sizes/" + asset + "-" + width + ".webp";
    const { size } = await sharp("public/" + asset + ".webp")
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toFile(file);
    console.log(file, Math.ceil(size / 1024), "KiB");
  }
