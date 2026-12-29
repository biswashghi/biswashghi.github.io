import path from 'path';
import { fileURLToPath } from 'url';
import CopyWebpackPlugin from 'copy-webpack-plugin';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import remarkFigureSizes from './scripts/remark-figure-sizes.mjs';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicPath = process.env.PUBLIC_PATH || '/';

// Produce WebP copies in the build output only. Retain the original served
// file for downloads, the art viewer and browsers that fall back to src.
const previews = [160, 400, 800, 1440].map(width => ({
  context: path.join(__dirname, 'src/assets'),
  from: '{images,uploads}/**/*.{png,jpg,jpeg,webp,avif}',
  globOptions: {
    caseSensitiveMatch: false,
    ignore: [
      ...(width > 160 ? ['**/images/projects/**'] : []),
      ...(width > 800 ? ['**/images/drawing/**'] : []),
    ],
  },
  to: 'assets/previews/[path][name][ext].' + width + '.webp',
  transform: {
    transformer: buffer => sharp(buffer).rotate().resize({ width, withoutEnlargement: true })
      .webp({ quality: width > 400 ? 85 : 80 }).toBuffer(),
    cache: { keys: { width } },
  },
}));

export default {
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'main.js',
    chunkFilename: '[name].[contenthash].js',
    publicPath,
    clean: true,
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/index.html',
      filename: 'index.html',
      favicon: './public/ahead.svg',
    }),
    new CopyWebpackPlugin({
      options: { concurrency: 4 },
      patterns: [
        ...previews,
        ...['newsreader', 'dm-sans'].map(name => ({
          from: 'node_modules/@fontsource-variable/' + name + '/LICENSE',
          to: 'assets/fonts/' + name + '-LICENSE.txt',
        })),
        {
          from: 'src/assets',
          to: 'assets',
          globOptions: {
            ignore: ['**/.DS_Store', '**/*.heic', '**/*.heif', '**/originals/**'],
          },
        },
        {
          from: 'public/resume.pdf',
          to: 'assets/resume.pdf',
        },
      ],
    }),
  ],
  module: {
    rules: [
      {
        test: /\.mdx$/,
        use: [
          { loader: 'babel-loader' },
          {
            loader: '@mdx-js/loader',
            options: {
              providerImportSource: '@mdx-js/react',
              remarkPlugins: [
                remarkFrontmatter,
                [remarkMdxFrontmatter, { name: 'meta' }],
                remarkFigureSizes,
              ],
            },
          },
        ],
      },
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: { loader: 'babel-loader' },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.woff2$/,
        type: 'asset/resource',
        generator: { filename: 'assets/fonts/[name].[contenthash][ext]' },
      },
      {
        test: /\.(png|jpe?g|gif|svg|webp|avif)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'assets/media/[name].[contenthash][ext]',
        },
      },
    ],
  },
  resolve: {
    extensions: ['.js', '.jsx', '.mdx'],
  },
  devServer: {
    static: {
      directory: path.join(__dirname, 'dist'),
      publicPath,
    },
    historyApiFallback: {
      index: `${publicPath}index.html`,
      disableDotRule: true,
    },
    devMiddleware: {
      publicPath,
    },
    compress: true,
    port: 8080,
  },
};
