import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { clinics, days, doctors, entries, shifts, services, packages } from '../src/data/site.js';

test('Every Arabic and English page has its own path, title and reading direction', () => {
  assert.equal(new Set(entries.map(({ path }) => path)).size, entries.length);
  for (const { path, name } of entries) {
    assert.ok(name.split('|')[1], path + ' needs an English title');
    for (const [language, direction] of [
      ['ar', 'rtl'],
      ['en', 'ltr'],
    ]) {
      const file = join('dist', language === 'en' ? 'en' : '', path, 'index.html');
      const html = readFileSync(file, 'utf8');
      assert.ok(html.includes('lang="' + language + '"'), file);
      assert.ok(html.includes('dir="' + direction + '"'), file);
      assert.equal(html.match(/<h1\b/g)?.length, 1, file);
    }
  }
});

test('Appointment options have distinct identifiers and valid clinic schedules', () => {
  const ids = [...doctors, ...services, ...packages].map((item) => item.id);
  assert.equal(ids.length, new Set(ids).size);
  assert.ok(ids.every(Boolean));
  for (const doctor of doctors) {
    assert.ok(clinics.includes(doctor.clinic), doctor.id);
    for (const slot of doctor.slots) {
      assert.ok(days[slot.d] && shifts[slot.p], doctor.id);
    }
  }
});

test('Review-only pages, sample medicines and simulated forms stay out of the static site', () => {
  const files = readdirSync('dist', { recursive: true });
  assert.ok(!files.includes('studio'));
  for (const file of files.filter((path) => /\.(?:html|js|xml|json)$/.test(path))) {
    assert.doesNotMatch(
      readFileSync(join('dist', file), 'utf8'),
      /\/studio|tylenol|growth-result|drug-compare|معاينة خاصة|data-pane="consult"/i,
      file,
    );
  }
});

test('Internal page links and section anchors resolve in both languages', () => {
  const pages = new Map();
  const appointments = new Set([...doctors, ...services, ...packages].map((entry) => entry.id));
  for (const d of doctors) for (const s of d.slots) appointments.add(d.id+'/'+d.id+s.d+s.p);
  for (const file of readdirSync('dist', { recursive: true }).filter((path) => path.endsWith('.html'))) {
    const html = readFileSync(join('dist', file), 'utf8');
    const path = '/' + file.replace(/index\.html$/, '').replace(/\/$/, '');
    const anchors = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(anchors).size, anchors.length, path);
    pages.set(path, { html, ids: new Set(anchors) });
  }
  for (const [path, { html }] of pages) {
    for (const [, href] of html.matchAll(/<a\s[^>]*?href="(\/[^"]*)"/g)) {
      const { pathname, hash } = new URL(href, 'http://localhost');
      const route = pathname.replace(/\/$/, '') || '/';
      assert.ok(pages.has(route), path + ' links to a missing page ' + href);
      if (!hash) continue;
      const ids = route.endsWith('/booking') ? appointments : pages.get(route).ids;
      assert.ok(ids.has(hash.slice(1)), path + ' links to an unknown target ' + href);
    }
  }
});
