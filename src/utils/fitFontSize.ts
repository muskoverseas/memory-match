/** Average width of a letter in Poppins SemiBold, as a share of the font size. */
const LETTER_WIDTH = 0.66;

/**
 * The largest font size, up to `baseSize`, at which `text` fits on one line of
 * the given width. Text is sized this way, and not only with the
 * `adjustsFontSizeToFit` prop, because that prop does nothing in a web
 * browser: there a long name was cut off with "…".
 */
export function fitFontSize(text: string, baseSize: number, width: number, minSize: number = baseSize * 0.6): number {
  if (text.length === 0 || width <= 0) return baseSize;
  return Math.max(minSize, Math.min(baseSize, width / (text.length * LETTER_WIDTH)));
}
