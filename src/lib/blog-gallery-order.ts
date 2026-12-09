/** Coloca la portada al inicio de la galería. */
export function orderGalleryWithCover(
  urls: string[],
  coverUrl: string | null,
): { imageUrls: string[]; imageUrl: string | undefined } {
  if (urls.length === 0) {
    return { imageUrls: [], imageUrl: undefined };
  }
  const cover =
    coverUrl && urls.includes(coverUrl) ? coverUrl : urls[0];
  const rest = urls.filter((u) => u !== cover);
  const imageUrls = [cover, ...rest];
  return { imageUrl: cover, imageUrls };
}
