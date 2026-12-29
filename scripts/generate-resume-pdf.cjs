/* Generates public/resume.pdf from src/data/resume (assembleResume()), the
 * same data the /resume page renders. The PDF is fitted to one page by
 * dropping lower-priority content from a copy; the website always shows the
 * full data. Set in Lato + Raleway Bold, decompressed from @fontsource woff2.
 */
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const wawoff2 = require('wawoff2');

const OUTPUT_PATH = path.join(__dirname, '..', 'public', 'resume.pdf');
const MARGIN = 42;
const GAP = 22;
const LINE_GAP = 0.2;
const COLOR = { text: '#182632', muted: '#53616b', accent: '#275c68', rule: '#b6c6cc' };
const FONT_FILES = {
  Lato: 'node_modules/@fontsource/lato/files/lato-latin-400-normal.woff2',
  'Lato-Bold': 'node_modules/@fontsource/lato/files/lato-latin-700-normal.woff2',
  'Raleway-Bold': 'node_modules/@fontsource/raleway/files/raleway-latin-700-normal.woff2',
};

// wawoff2's decompress() is backed by a shared WASM module that isn't
// reentrant — decompressing fonts concurrently (e.g. Promise.all) corrupts
// the output. Must stay sequential.
const loadFonts = async () => {
  const fonts = {};
  for (const [name, filename] of Object.entries(FONT_FILES)) {
    const compressed = fs.readFileSync(path.resolve(__dirname, '..', filename));
    fonts[name] = Buffer.from(await wawoff2.decompress(compressed));
  }
  return fonts;
};

const contentWidth = (doc) => doc.page.width - MARGIN * 2;
const bulletText = (bullet) => typeof bullet === 'string' ? bullet : bullet.text;
const bulletPriority = (bullet) => typeof bullet === 'string' ? 2 : bullet.priority ?? 2;
const entryBullets = (entry) => [...(entry.bullets || []), ...(entry.groups || []).flatMap((group) => group.bullets || [])];

const textHeight = (doc, text, width, size = 10.5, font = 'Lato') =>
  doc.font(font).fontSize(size).heightOfString(text, { width, lineGap: LINE_GAP });

const writeText = (doc, text, left, top, width, size = 10.5, font = 'Lato', color = COLOR.text, options = {}) => {
  doc.font(font).fontSize(size).fillColor(color).text(text, left, top, { width, lineGap: LINE_GAP, ...options });
  return doc.y;
};

const ensureRoom = (doc, height) => {
  if (doc.y + height > doc.page.height - doc.page.margins.bottom && doc.y > doc.page.margins.top) doc.addPage();
};

const section = (doc, label, left = MARGIN, width = contentWidth(doc)) => {
  ensureRoom(doc, 55);
  writeText(doc, label.toUpperCase(), left, doc.y, width, 10, 'Lato-Bold', COLOR.accent);
  doc.moveTo(left, doc.y + 3).lineTo(left + width, doc.y + 3).lineWidth(0.7).strokeColor(COLOR.rule).stroke();
  doc.y += 7;
};

// Title on the left, meta (dates) right-aligned on the same line. Measured
// and ensureRoom()'d first so the pair never straddles a page break.
const headerRow = (doc, title, meta, { size, color = COLOR.text, link, after = 3 }) => {
  const width = contentWidth(doc);
  const metaWidth = meta ? Math.min(width * 0.38, doc.font('Lato').fontSize(9.2).widthOfString(meta) + 2) : 0;
  const titleWidth = width - (metaWidth ? metaWidth + 14 : 0);
  const titleHeight = textHeight(doc, title, titleWidth, size, 'Lato-Bold');
  const metaHeight = meta ? textHeight(doc, meta, metaWidth, 9.2) : 0;
  const height = Math.max(titleHeight, metaHeight);
  ensureRoom(doc, height + 35);
  const top = doc.y;
  writeText(doc, title, MARGIN, top, titleWidth, size, 'Lato-Bold', color, { link });
  if (meta) writeText(doc, meta, MARGIN + width - metaWidth, top + (size - 9.2) * 0.6, metaWidth, 9.2, 'Lato', COLOR.muted, { align: 'right' });
  doc.y = top + height + after;
};

const itemHeader = (doc, entry) =>
  headerRow(doc, entry.title, entry.meta, { size: 11, color: entry.link ? COLOR.accent : COLOR.text, link: entry.link });

const bulletLine = (doc, bullet, left = MARGIN, width = contentWidth(doc), size = 10.5) => {
  const text = bulletText(bullet);
  ensureRoom(doc, textHeight(doc, text, width - 12, size));
  const top = doc.y;
  writeText(doc, '\u2022', left, top, 8, size);
  writeText(doc, text, left + 12, top, width - 12, size);
  doc.y += 2;
};

const renderEntries = (doc, entries) => {
  entries.forEach((entry, index) => {
    if (index) doc.y += 5;
    itemHeader(doc, entry);
    (entry.bullets || []).forEach((bullet) => bulletLine(doc, bullet));
    (entry.groups || []).filter((group) => group.bullets?.length).forEach((group, groupIndex) => {
      if (groupIndex) doc.y += 2;
      headerRow(doc, group.label, group.meta, { size: 10, color: COLOR.muted, after: 2 });
      group.bullets.forEach((bullet) => bulletLine(doc, bullet));
    });
  });
};

const contactBlock = (doc, profile) => {
  const parts = [profile.phone, profile.email, profile.linkedin, profile.website].filter(Boolean);
  doc.font('Lato').fontSize(9.4);
  parts.forEach((part, index) => {
    doc.fillColor(COLOR.muted).text(part.label, { continued: index < parts.length - 1, link: part.href });
    if (index < parts.length - 1) doc.text('  |  ', { continued: true, link: null });
  });
};

const renderSkills = (doc, skills) => {
  const width = (contentWidth(doc) - GAP) / 2;
  const middle = Math.ceil(skills.length / 2);
  const columns = [skills.slice(0, middle), skills.slice(middle)];
  const heights = columns.map((column) => column.reduce((height, skill) => height + textHeight(doc, `${skill.label}: ${skill.value}`, width, 9.5) + 4, 0));
  const height = Math.max(...heights);
  ensureRoom(doc, height + 32);
  section(doc, 'Skills');
  const top = doc.y;
  columns.forEach((column, index) => {
    doc.y = top;
    column.forEach((skill) => {
      writeText(doc, `${skill.label}: ${skill.value}`, MARGIN + index * (width + GAP), doc.y, width, 9.5);
      doc.y += 4;
    });
  });
  doc.y = top + height;
};

const credentialHeight = (doc, entries, width) => entries.reduce((height, entry) => height
  + textHeight(doc, entry.title, width, 10, 'Lato-Bold')
  + (entry.meta ? textHeight(doc, entry.meta, width, 9.4) + 3 : 0)
  + entryBullets(entry).reduce((total, bullet) => total + textHeight(doc, bulletText(bullet), width - 12, 9.5) + 4, 0)
  + 7, 0);

const renderCredentials = (doc, resume) => {
  const columns = [
    { label: 'Education', entries: resume.education, left: MARGIN, width: 294 },
    { label: 'Certifications', entries: resume.certifications, left: MARGIN + 294 + GAP, width: contentWidth(doc) - 294 - GAP },
  ].filter((column) => column.entries.length);
  if (!columns.length) return;
  const height = Math.max(...columns.map((column) => credentialHeight(doc, column.entries, column.width))) + 27;
  ensureRoom(doc, height);
  const top = doc.y;
  const bottoms = columns.map((column) => {
    doc.y = top;
    section(doc, column.label, column.left, column.width);
    column.entries.forEach((entry) => {
      writeText(doc, entry.title, column.left, doc.y, column.width, 10, 'Lato-Bold');
      if (entry.meta) writeText(doc, entry.meta, column.left, doc.y + 3, column.width, 9.4, 'Lato', COLOR.muted);
      entryBullets(entry).forEach((bullet) => bulletLine(doc, bullet, column.left, column.width, 9.5));
      doc.y += 7;
    });
    return doc.y;
  });
  doc.y = Math.max(...bottoms);
};

const buildDoc = (resume, fonts) => {
  const doc = new PDFDocument({
    size: 'LETTER',
    margins: { top: 30, left: MARGIN, right: MARGIN, bottom: 30 },
    bufferPages: true,
    info: { Title: `${resume.profile.name} - Resume`, Author: resume.profile.name },
  });
  Object.entries(fonts).forEach(([name, buffer]) => doc.registerFont(name, buffer));
  writeText(doc, resume.profile.name, MARGIN, doc.y, contentWidth(doc), 22, 'Raleway-Bold');
  doc.y += 5;
  doc.x = MARGIN;
  contactBlock(doc, resume.profile);
  doc.y += 10;
  writeText(doc, resume.summary, MARGIN, doc.y, contentWidth(doc));
  doc.y += 9;
  if (resume.experience.length) {
    section(doc, 'Experience');
    renderEntries(doc, resume.experience);
    doc.y += 6;
  }
  if (resume.projects.length) {
    section(doc, 'Projects');
    renderEntries(doc, resume.projects);
    doc.y += 6;
  }
  if (resume.skills.length) renderSkills(doc, resume.skills);
  doc.y += 6;
  renderCredentials(doc, resume);
  return doc;
};

const dropLowestPriority = (resume) => {
  let target;
  const consider = (priority, remove) => {
    if (priority > 1 && (!target || priority >= target.priority)) target = { priority, remove };
  };
  [resume.experience, resume.projects, resume.education, resume.certifications].forEach((entries) => {
    entries.forEach((entry, entryIndex) => {
      const lists = [entry.bullets, ...(entry.groups || []).map((group) => group.bullets)].filter(Boolean);
      lists.forEach((list) => list.forEach((bullet, index) => {
        consider(bulletPriority(bullet), () => bulletText(list.splice(index, 1)[0]));
      }));
      if (!entryBullets(entry).some((bullet) => bulletPriority(bullet) <= 1)) {
        consider(entry.priority, () => entries.splice(entryIndex, 1)[0].title);
      }
    });
  });
  return target ? target.remove() : null;
};

const fitToOnePage = (source, fonts) => {
  const resume = structuredClone(source);
  const dropped = [];
  for (;;) {
    const probe = buildDoc(resume, fonts);
    const pages = probe.bufferedPageRange().count;
    probe.resume();
    probe.end();
    if (pages <= 1) return { resume, dropped, pages };
    const removed = dropLowestPriority(resume);
    if (removed === null) return { resume, dropped, pages };
    dropped.push(removed);
  }
};

const addPageNumbers = (doc) => {
  const range = doc.bufferedPageRange();
  if (range.count < 2) return;
  for (let pageIndex = range.start; pageIndex < range.start + range.count; pageIndex += 1) {
    doc.switchToPage(pageIndex);
    const bottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    writeText(doc, `Page ${pageIndex + 1} of ${range.count}`, MARGIN, doc.page.height - 23, contentWidth(doc), 8, 'Lato', COLOR.muted, { align: 'center', lineBreak: false });
    doc.page.margins.bottom = bottom;
  }
};

const generate = async () => {
  require('@babel/register')({ presets: ['@babel/preset-env'], only: [path.resolve(__dirname, '..', 'src')] });
  const assembleResume = require('../src/data/resume').default;
  const fonts = await loadFonts();
  const { resume, dropped, pages } = fitToOnePage(assembleResume(), fonts);
  dropped.forEach((text) => console.log(`generate-resume-pdf: dropped to fit one page: "${text}"`));
  if (pages > 1) console.warn(`generate-resume-pdf: protected content requires ${pages} pages; no priority-1 bullets were removed`);
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  const doc = buildDoc(resume, fonts);
  addPageNumbers(doc);
  await new Promise((resolve, reject) => {
    const stream = fs.createWriteStream(OUTPUT_PATH);
    stream.on('finish', resolve);
    stream.on('error', reject);
    doc.on('error', reject);
    doc.pipe(stream);
    doc.end();
  });
  console.log(`generate-resume-pdf: wrote ${path.relative(process.cwd(), OUTPUT_PATH)} (${pages} page${pages === 1 ? '' : 's'})`);
};

module.exports = { loadFonts, buildDoc, dropLowestPriority, fitToOnePage, addPageNumbers };

if (require.main === module) {
  generate().catch((error) => {
    console.error('generate-resume-pdf: failed', error);
    process.exitCode = 1;
  });
}
