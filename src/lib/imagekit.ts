export const IMAGEKIT_ENDPOINT = "https://ik.imagekit.io/nmqr69boi";
const SITE = "https://rbstudiosmusic.kliv.site";

/** Chhota, compressed thumbnail URL (ImageKit web proxy ke through). */
export function thumb(url: string | null | undefined, size = 400): string {
  if (!url) return "";
  if (url.startsWith(IMAGEKIT_ENDPOINT)) return url;
  const abs = url.startsWith("/") ? SITE + url : url;
  if (!abs.startsWith(SITE)) return url;
  return `${IMAGEKIT_ENDPOINT}/tr:w-${size},h-${size},q-70,f-auto/${abs}`;
}
