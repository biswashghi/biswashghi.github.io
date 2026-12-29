const path = require('node:path');
const sharp = require('sharp');

// Reserve each drawing's space before its lazy preview loads. Only the gallery
// needs this enriched copy of the catalog. The editor still reads plain paths.
module.exports = async function artLoader(source) {
  const buckets = JSON.parse(source);
  for (const bucket of buckets) {
    bucket.drawings = await Promise.all(bucket.drawings.map(async drawing => {
      const src = `/assets/images/drawing/${drawing}`;
      const file = path.join(this.rootContext, 'src', src);
      this.addDependency(file);
      const metadata = await sharp(file).metadata();
      const { width, height } = metadata.autoOrient ?? metadata;
      return { src, width, height };
    }));
  }
  return `export default ${JSON.stringify(buckets)};`;
};
