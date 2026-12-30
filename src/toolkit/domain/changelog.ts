/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** One release of an app's changelog. */
export interface ChangelogRelease {
  /** Its heading, usually the date. */
  title: string;
  version?: string;
  sections: Array<{title: string; items: string[]}>;
}

const VERSION = /^\*\*Version:\*\*\s*`?([^`\s]+)`?/;

/**
 * Reads the changelog format the apps keep in their repositories: `# <date>`, `**Version:** \`x\``, then `### Added`
 * and its list. A heading without a version (the file's title, what is not released yet) is left out.
 */
export const parseChangelog = (markdown: string): ChangelogRelease[] => {
  const releases: ChangelogRelease[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const text = line.trim();
    const release = releases[releases.length - 1];
    if (/^##? /.test(text)) {
      releases.push({title: text.replace(/^#+\s*/, ''), sections: []});
    } else if (!release) {
      continue;
    } else if (VERSION.test(text)) {
      release.version = VERSION.exec(text)![1];
    } else if (/^#{3,} /.test(text)) {
      release.sections.push({title: text.replace(/^#+\s*/, ''), items: []});
    } else if (/^[-*] /.test(text)) {
      if (!release.sections.length)
        release.sections.push({title: '', items: []});
      release.sections[release.sections.length - 1].items.push(text.slice(2));
    }
  }
  return releases.filter(({version}) => version && /\d/.test(version));
};
