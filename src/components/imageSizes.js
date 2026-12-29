// Paths mirror the WebP variants emitted by CopyWebpackPlugin. External URLs,
// SVG icons and the editor's object URLs keep their original source.
function variants(src, widths, sizes) {
  if (!/^\/assets\/(images|uploads)\/.+\.(png|jpe?g|webp|avif)$/i.test(src)) return {};
  if (src.startsWith('/assets/images/projects/') && widths.length > 1) return {};
  if (src.startsWith('/assets/images/drawing/')) widths = widths.filter(w => w <= 800);
  const base = src.replace('/assets/', '/assets/previews/').replaceAll(' ', '%20');
  return { sizes, srcSet: widths.map(w => `${base}.${w}.webp ${w}w`).join(', ') };
}

export const thumbnail = src => variants(src, [160], '72px');
export const drawing = src => variants(src, [160, 400, 800],
  '(max-width: 900px) 50vw, min(45vw, 550px)');
export const articleImage = src => variants(src, [400, 800, 1440], 'min(100vw, 750px)');
