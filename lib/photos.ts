import sharp from "sharp";

/** Per photo, after the browser has already shrunk it. */
export const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

const ACCEPTED_FORMATS = new Set(["jpeg", "png", "webp"]);

export class PhotoError extends Error {}

/**
 * Re-encodes an uploaded photo as WebP. Turning it upright and writing a
 * fresh file drops everything else the original carried, including GPS
 * location and camera details, and anything that isn't a real photo fails.
 */
export async function preparePhoto(file: File): Promise<Buffer> {
  if (file.size === 0 || file.size > MAX_PHOTO_BYTES) {
    throw new PhotoError("Each photo needs to be under 3 MB.");
  }

  const input = Buffer.from(await file.arrayBuffer());
  const image = sharp(input, { failOn: "error", limitInputPixels: 50_000_000 });

  let format: string | undefined;

  try {
    format = (await image.metadata()).format;
  } catch {
    throw new PhotoError("One of the photos couldn't be read.");
  }

  if (!format || !ACCEPTED_FORMATS.has(format)) {
    throw new PhotoError("Photos need to be JPEG, PNG or WebP.");
  }

  return image
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
}
