export const ROW_THUMB_PX = 48;

export function coverCrop(width: number, height: number): { x: number; y: number; side: number } {
  const side = Math.min(width, height);
  return { x: Math.floor((width - side) / 2), y: Math.floor((height - side) / 2), side };
}

export async function shrinkImage(src: string): Promise<string | null> {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = ROW_THUMB_PX;
  canvas.height = ROW_THUMB_PX;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const { x, y, side } = coverCrop(image.naturalWidth, image.naturalHeight);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, x, y, side, side, 0, 0, ROW_THUMB_PX, ROW_THUMB_PX);
  return canvas.toDataURL('image/png');
}

export function createThumbnailQueue(
  load: (id: string) => Promise<string | null>,
  maxEntries = 300,
): { get(id: string): Promise<string | null> } {
  const cache = new Map<string, Promise<string | null>>();
  let tail: Promise<unknown> = Promise.resolve();

  return {
    get(id) {
      const cached = cache.get(id);
      if (cached) return cached;
      const result = tail.then(() => load(id)).catch(() => null);
      tail = result;
      cache.set(id, result);
      if (cache.size > maxEntries) cache.delete(cache.keys().next().value!);
      return result;
    },
  };
}
