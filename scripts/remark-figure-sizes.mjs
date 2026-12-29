import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import groupFigures from '../src/blog/groupFigures.cjs';

const isFigure = node => node.type === 'mdxJsxFlowElement' && node.name === 'Figure';

// Reserve the exact space for local photos before the reader scrolls to them.
export default function remarkFigureSizes() {
  return async function visit(node) {
    if (isFigure(node)) {
      const attrs = node.attributes;
      const src = attrs.find(attr => attr.name === 'src')?.value;
      if (typeof src !== 'string' || !/^\/assets\/(images|uploads)\/[\w./-]+$/.test(src) || src.includes('..')) return;
      if (attrs.some(attr => attr.name === 'width' || attr.name === 'height')) return;

      const file = fileURLToPath(new URL('../src' + src, import.meta.url));
      const metadata = await sharp(file).metadata();
      const { width, height } = metadata.autoOrient ?? metadata;
      attrs.push(
        { type: 'mdxJsxAttribute', name: 'width', value: String(width) },
        { type: 'mdxJsxAttribute', name: 'height', value: String(height) }
      );
    }
    if (node.children) await Promise.all(node.children.map(visit));
    // Only group siblings at article level. Leave explicit layouts alone.
    if (node.type === 'root') {
      node.children = groupFigures(node.children, isFigure, children => ({
        type: 'mdxJsxFlowElement', name: 'Gallery', attributes: [], children,
      }));
    }
  };
}
