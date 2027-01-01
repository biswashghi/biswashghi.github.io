// Paths mirror the WebP variants emitted by CopyWebpackPlugin. External URLs,
// SVG icons and the editor's object URLs keep their original source.
function variants(src, widths, sizes) {
  if (!/^\/assets\/(images|uploads)\/.+\.(png|jpe?g|webp|avif)$/i.test(src)) return {};
  if (src.startsWith('/assets/images/drawing/')) widths = widths.filter(w => w <= 800);
  const base = src.replace('/assets/', '/assets/previews/').replaceAll(' ', '%20');
  return { sizes, srcSet: widths.map(w => `${base}.${w}.webp ${w}w`).join(', ') };
}

export const thumbnail = src => variants(src, [160], '72px');
export const projectScreenshot = src => variants(src, [400, 800, 1440],
  '(max-width: 750px) 94vw, min(45vw, 540px)');
export const drawing = src => variants(src, [160, 400, 800],
  '(max-width: 900px) 50vw, min(45vw, 550px)');
// Lazy figures reserve their aspect ratio, so the browser can pick the
// smallest preview that fits each photo's actual share of a row.
export const articleImage = (src, { autoSize = false } = {}) => variants(src, [400, 800, 1440],
  autoSize ? 'auto, min(100vw, 750px)' : 'min(100vw, 750px)');
