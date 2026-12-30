import {execFileSync} from 'node:child_process';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const entries = [
  'site-footer.js',
  'material-next-home.js',
  'code-block.js',
  'app-showcase.js',
  'expressive-tab-bar.js',
  'loading-indicator.js',
  'motion/index.js',
  'docs-page.js',
  'docs-shell.js',
  'docs-top-app-bar.js',
  'docs-vertical-tabs.js',
  'docs-table-of-contents.js',
  'marketing/index.js',
  'launcher/index.js',
  'app-shell/index.js',
  'theme/index.js',
  'toolkit/index.js',
];

for (const entry of entries) {
  await import(new URL(`../dist/${entry}`, import.meta.url));
}

console.log(`Imported ${entries.length} package entries.`);

// The generator reads Android's files as the app shows them.
const folder = mkdtempSync(join(tmpdir(), 'mnw-android-content-'));
try {
  const strings = join(folder, 'strings.xml');
  const out = join(folder, 'content.mjs');
  writeFileSync(
    strings,
    `<resources>
      <!-- <string name="question_9">Old</string> -->
      <string name="question_2">Second?</string>
      <string name="question_1" translatable="false">It\\'s <b>first</b> &amp; free?</string>
      <string name="summary_preference_faq_1">Yes.\\nReally.</string>
      <string name="summary_preference_faq_2">"No"</string>
    </resources>`
  );
  const command = [
    fileURLToPath(new URL('../bin/mnw-android-content.mjs', import.meta.url)),
    ...['--out', out, '--questions', strings, '--strings', strings],
  ];
  execFileSync(process.execPath, command);
  execFileSync(process.execPath, [...command, '--check']);
  const {QUESTIONS, STRINGS} = await import(pathToFileURL(out).href);
  const expected = [
    ["It's first & free?", 'Yes.\nReally.'],
    ['Second?', 'No'],
  ];
  if (JSON.stringify(QUESTIONS) !== JSON.stringify(expected))
    throw new Error(`mnw-android-content read ${JSON.stringify(QUESTIONS)}`);
  if (Object.keys(STRINGS).length !== 4)
    throw new Error(`mnw-android-content read ${Object.keys(STRINGS)}`);
} finally {
  rmSync(folder, {recursive: true});
}
console.log('mnw-android-content reads an app.');
