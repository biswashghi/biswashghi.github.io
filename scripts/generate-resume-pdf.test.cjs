const assert = require('node:assert/strict');
const { before, test } = require('node:test');
const path = require('node:path');
const { loadFonts, buildDoc, dropLowestPriority, fitToOnePage, addPageNumbers } = require('./generate-resume-pdf.cjs');

require('@babel/register')({ presets: ['@babel/preset-env'], only: [path.resolve(__dirname, '..', 'src')] });
const assembleResume = require('../src/data/resume').default;
let fonts;
before(async () => { fonts = await loadFonts(); });

const emptyEntries = () => ({ experience: [], projects: [], education: [], certifications: [] });
const finish = (doc) => { doc.resume(); doc.end(); };
const allBullets = (resume) => [...resume.experience, ...resume.projects, ...resume.education, ...resume.certifications]
  .flatMap((entry) => [...(entry.bullets || []), ...(entry.groups || []).flatMap((group) => group.bullets)]);

test('drops highest priority number first, then the last item in document order', () => {
  const resume = emptyEntries();
  resume.experience.push({ bullets: [
    { text: 'Protected', priority: 1 },
    { text: 'Earlier optional', priority: 3 },
  ] });
  resume.projects.push({ bullets: [{ text: 'Later optional', priority: 3 }, 'Default priority'] });
  assert.equal(dropLowestPriority(resume), 'Later optional');
  assert.equal(dropLowestPriority(resume), 'Earlier optional');
  assert.equal(dropLowestPriority(resume), 'Default priority');
  assert.equal(dropLowestPriority(resume), null);
  assert.equal(resume.experience[0].bullets[0].text, 'Protected');
});

test('drops an optional role as a whole without leaving its heading', () => {
  const resume = emptyEntries();
  resume.experience.push({ title: 'Old role', priority: 4, bullets: [{ text: 'Old work', priority: 3 }] });
  assert.equal(dropLowestPriority(resume), 'Old role');
  assert.equal(resume.experience.length, 0);
});

test('cannot remove a protected bullet through its optional parent entry', () => {
  const resume = emptyEntries();
  resume.experience.push({ title: 'Important role', priority: 4, groups: [{ label: 'Group', bullets: [
    { text: 'Protected', priority: 1 }, { text: 'Optional', priority: 3 },
  ] }] });
  assert.equal(dropLowestPriority(resume), 'Optional');
  assert.equal(dropLowestPriority(resume), null);
  assert.equal(resume.experience.length, 1);
});

test('fits an overflowing resume to one page without mutating its source or losing protected content', () => {
  const source = assembleResume();
  source.experience.push({ title: 'Filler role', meta: '2010 - 2012', bullets: Array.from({ length: 20 }, (_, index) => ({
    priority: 3,
    text: `Optional filler achievement ${index + 1}: long enough to wrap onto a second line of the PDF so the resume overflows one page.`,
  })) });
  const snapshot = structuredClone(source);
  const protectedTexts = allBullets(source).filter((bullet) => bullet.priority === 1).map((bullet) => bullet.text);
  const result = fitToOnePage(source, fonts);
  assert.equal(result.pages, 1);
  assert.ok(result.dropped.length > 0);
  assert.deepEqual(source, snapshot);
  const retained = allBullets(result.resume).map((bullet) => bullet.text);
  protectedTexts.forEach((text) => assert.ok(retained.includes(text)));
  const doc = buildDoc(result.resume, fonts);
  assert.equal(doc.bufferedPageRange().count, 1);
  assert.ok(doc.y < doc.page.height - doc.page.margins.bottom);
  finish(doc);
});

test('fitting the real resume leaves assembleResume() output untouched', () => {
  const snapshot = assembleResume();
  fitToOnePage(assembleResume(), fonts);
  assert.deepEqual(assembleResume(), snapshot);
});

test('keeps multiple pages when protected content cannot fit, without orphan footer pages', () => {
  const source = assembleResume();
  source.experience = [{ title: 'Protected experience', meta: '2020 - Present', bullets: Array.from({ length: 36 }, (_, index) => ({
    priority: 1,
    text: `Required achievement ${index + 1}: designed distributed event processing with production validation and coordinated migration across engineering teams.`,
  })) }];
  source.projects = [];
  const result = fitToOnePage(source, fonts);
  assert.ok(result.pages > 1);
  assert.equal(result.dropped.length, 0);
  assert.equal(result.resume.experience[0].bullets.length, 36);
  const doc = buildDoc(result.resume, fonts);
  const beforeFooters = doc.bufferedPageRange().count;
  addPageNumbers(doc);
  assert.equal(doc.bufferedPageRange().count, beforeFooters);
  finish(doc);
});
