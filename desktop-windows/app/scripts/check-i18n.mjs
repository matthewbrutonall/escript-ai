import fs from 'node:fs/promises';
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = { documentElement: {} };
const { LANGUAGES, hasTranslation, keyed } = await import('../src/i18n.js');
const { keyedTranslations } = await import('../src/main-app-keyed-translations.js');
const source = await fs.readFile(new URL('../src/main.js', import.meta.url), 'utf8');
const dynamic = [...source.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)].map((match) => match[1]);
const template = source.match(/app\.innerHTML\s*=\s*`([\s\S]*?)`;/)?.[1] || '';
const staticMarkup = template.replace(/\$\{[\s\S]*?\}/g, ' ');
const staticText = [
  ...[...staticMarkup.matchAll(/>([^<>]+)</g)].map((match) => match[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim()),
  ...[...staticMarkup.matchAll(/(?:aria-label|title|alt|placeholder)="([^"]+)"/g)].map((match) => match[1]),
].filter((text) => (text.length >= 4 || /\s/.test(text)) && /[A-Za-z]/.test(text));
const intentionallyEnglish = new Set([...LANGUAGES.map(([code]) => code), 'Google Gemini', 'Escript AI', '0 characters']);
const phrases = [...new Set([...Object.keys(keyed), ...dynamic, ...staticText])].filter((phrase) => !intentionallyEnglish.has(phrase));
const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort().join(',');
const d7Sources = Object.keys(keyedTranslations.ar || {});
for (const [code] of LANGUAGES.filter(([code]) => code !== 'en')) {
  const missingD7 = d7Sources.filter((source) => !keyedTranslations[code]?.[source]);
  if (missingD7.length) throw new Error(`${code} is missing ${missingD7.length} D7 translations: ${missingD7.join('; ')}`);
}
for (const [code, translations] of Object.entries(keyedTranslations)) {
  for (const [source, value] of Object.entries(translations)) {
    if (placeholders(source) !== placeholders(value)) throw new Error(`${code} placeholder mismatch for ${source}`);
  }
}
for (const [code] of LANGUAGES) {
  const missing = phrases.filter((phrase) => !hasTranslation(code, phrase));
  if (missing.length) console.log(`${code} (${missing.length} deliberate English fallbacks):\n${missing.map((phrase) => `  ${phrase}`).join('\n')}`);
}
