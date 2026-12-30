#!/usr/bin/env node
// Writes what an app's previews share with the Android app as one JavaScript
// module, so its help questions, changelog and other words have one source.
//
//   npx mnw-android-content --out src/config/android-content.js \
//     --changelog ../../CHANGELOG.md \
//     --questions ../../feature/faq/src/main/res/values/strings.xml \
//     --strings ../../feature/permissions/src/main/res/values/strings.xml
//
// It exports what it was given: CHANGELOG, the file's text; QUESTIONS, the
// `question_<n>` and `summary_preference_faq_<n>` pairs, in order; STRINGS,
// every string by name (--strings can repeat, a later file wins). With
// --check nothing is written, and an outdated module is an error.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';

const options = {strings: []};
const args = process.argv.slice(2);
while (args.length) {
  const name = args.shift().replace(/^--/, '');
  if (name === 'check') options.check = true;
  else if (name === 'strings') options.strings.push(args.shift());
  else if (['out', 'changelog', 'questions'].includes(name))
    options[name] = args.shift();
  else fail(`Unknown option --${name}`);
}
if (!options.out) fail('Where to? Pass --out <file.js>');

function fail(message) {
  console.error(message);
  process.exit(1);
}

const read = (path) => {
  if (!path || !existsSync(path)) fail(`Not found: ${path}`);
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
};

const ENTITIES = {lt: '<', gt: '>', quot: '"', apos: "'", amp: '&'};
const character = (code) =>
  String.fromCodePoint(
    code[0] === 'x' ? parseInt(code.slice(1), 16) : Number(code)
  );

/** A string resource as the app shows it: no markup, entities and escapes resolved. */
const text = (xml) =>
  xml
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(x?[\da-f]+);/gi, (_, code) => character(code.toLowerCase()))
    .replace(/&(lt|gt|quot|apos|amp);/g, (_, name) => ENTITIES[name])
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^"([\s\S]*)"$/, '$1')
    .replace(/\\u([\da-f]{4})/gi, (_, code) => character(`x${code}`))
    .replace(/ ?\\n ?/g, '\n')
    .replace(/\\(.)/g, '$1');

const stringsOf = (path) =>
  Object.fromEntries(
    [
      ...read(path)
        .replace(/<!--[\s\S]*?-->/g, '')
        .matchAll(/<string\s[^>]*?name="([^"]+)"[^>]*>([\s\S]*?)<\/string>/g),
    ].map(([, name, value]) => [name, text(value)])
  );

const parts = [];
const add = (name, value) =>
  parts.push(`export const ${name} = ${JSON.stringify(value, null, 2)};`);

if (options.changelog) add('CHANGELOG', read(options.changelog));
if (options.questions) {
  const strings = stringsOf(options.questions);
  const questions = Object.keys(strings)
    .map((name) => Number(/^question_(\d+)$/.exec(name)?.[1]))
    .filter(Boolean)
    .sort((a, b) => a - b)
    .map((n) => {
      const answer = strings[`summary_preference_faq_${n}`];
      if (!answer) fail(`question_${n} has no summary_preference_faq_${n}`);
      return [strings[`question_${n}`], answer];
    });
  if (!questions.length) fail(`No question_<n> in ${options.questions}`);
  add('QUESTIONS', questions);
}
if (options.strings.length)
  add('STRINGS', Object.assign({}, ...options.strings.map(stringsOf)));

const content = `// Generated from the Android app by mnw-android-content. Change the app's files instead.\n\n${parts.join('\n\n')}\n`;
const out = resolve(options.out);
const current = existsSync(out)
  ? readFileSync(out, 'utf8').replace(/\r\n/g, '\n')
  : null;
if (options.check) {
  if (current !== content)
    fail(`${options.out} is not up to date with the app`);
  console.log(`${options.out} is up to date`);
} else {
  if (current !== content) {
    mkdirSync(dirname(out), {recursive: true});
    writeFileSync(out, content);
  }
  console.log(`Android content -> ${options.out}`);
}
