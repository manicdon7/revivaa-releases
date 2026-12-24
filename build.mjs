// Writes public/index.html from this repository's GitHub releases. The workflow "Page" runs it whenever a release is
// published, changed or removed, so nobody edits the page by hand. By hand: GITHUB_TOKEN=$(gh auth token) node build.mjs
import { writeFileSync } from 'node:fs';

const REPO = 'manicdon7/revivaa-releases';
const SITE = 'https://revivaa.itsmani.xyz';
const FILE = 'revivaa.apk';
const FILE_32 = 'revivaa-32bit.apk';

async function github(path) {
  const token = process.env.GITHUB_TOKEN;
  const res = await fetch(`https://api.github.com/repos/${REPO}/${path}`, {
    headers: { accept: 'application/vnd.github+json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${path}`);
  return res.json();
}

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const day = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
const mb = (file) => `${Math.round(file.size / 1e6)} MB`;
const version = (r) => escape(r.tag_name.replace(/^v/, ''));
const file = (r, name) => r.assets.find((a) => a.name === name);
const sha = (a) => escape((a.digest ?? '').replace(/^sha256:/, ''));
const notes = (r) =>
  (r.body ?? '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escape(line)}</p>`)
    .join('\n        ');

// "Latest" is asked for by name, because the download address goes to the same one.
const [latest, all] = await Promise.all([github('releases/latest'), github('releases?per_page=100')]);
const main = file(latest, FILE);
const older = file(latest, FILE_32);
if (!main) throw new Error(`${latest.tag_name} has no ${FILE}, so the download button would not work`);
const earlier = all.filter(
  (r) => !r.draft && !r.prerelease && r.id !== latest.id && /^v\d+\.\d+\.\d+$/.test(r.tag_name) && file(r, FILE),
);

const row = (r) => {
  const small = file(r, FILE_32);
  return `
          <li>
            <h3>${version(r)}</h3>
            <p class="meta">${day(r.published_at)}</p>
            <div class="notes">${notes(r)}</div>
            <p class="meta">
              <a href="/${escape(r.tag_name)}/${FILE}">Download ${version(r)} (${mb(file(r, FILE))})</a>${
                small ? `\n              <a href="/${escape(r.tag_name)}/${FILE_32}">32-bit (${mb(small)})</a>` : ''
              }
            </p>
          </li>`;
};

const html = `<!doctype html>
<!-- Written by build.mjs from the GitHub releases. Change that file, not this one. -->
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Revivaa for Android: every version</title>
    <meta name="description" content="Download the newest version of Revivaa for Android, or an earlier one." />
    <meta name="theme-color" content="#FBF7F2" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#17141D" media="(prefers-color-scheme: dark)" />
    <meta property="og:title" content="Revivaa for Android" />
    <meta property="og:description" content="Download the newest version, ${version(latest)}, or an earlier one." />
    <meta property="og:image" content="https://revivaa-releases.itsmani.xyz/assets/icon.png" />
    <link rel="icon" href="/assets/favicon.png" />
    <link rel="apple-touch-icon" href="/assets/icon.png" />
    <link rel="preload" href="/assets/schibsted-400.ttf" as="font" type="font/ttf" crossorigin />
    <link rel="preload" href="/assets/young-serif-400.ttf" as="font" type="font/ttf" crossorigin />
    <link rel="stylesheet" href="/assets/site.css" />
    <link rel="stylesheet" href="/assets/releases.css" />
  </head>
  <body>
    <header class="bar">
      <div class="bar-inner">
        <a class="brand" href="/" aria-label="Revivaa releases">
          <img src="/assets/icon.png" width="36" height="36" alt="" />
          <span>revivaa</span>
        </a>
        <nav class="bar-nav" aria-label="Page">
          <a class="btn btn-sm btn-ghost" href="${SITE}">What is Revivaa?</a>
        </nav>
      </div>
    </header>

    <main class="doc">
      <img class="app-icon" src="/assets/icon.png" width="80" height="80" alt="" />
      <h1>Revivaa for Android</h1>
      <p class="now">Version <b>${version(latest)}</b> &middot; ${day(latest.published_at)} &middot; Android 7 or newer</p>
      <div class="cta">
        <a class="btn" href="/${FILE}">Download (${mb(main)})</a>${
          older ? `\n        <a class="btn btn-ghost" href="/${FILE_32}">For older phones (${mb(older)})</a>` : ''
        }
      </div>${
        older
          ? `\n      <p class="meta">If your phone says the app is not compatible, take the one for older phones.</p>`
          : ''
      }
      <p class="meta">
        Updating? Install it over the old one: your account and stamps stay.
        <a href="${SITE}/#install">How to install</a>
      </p>

      <h2>New in ${version(latest)}</h2>
      <div class="notes">
        ${notes(latest) || '<p>Small fixes.</p>'}
      </div>
${
  earlier.length
    ? `
      <h2>Earlier versions</h2>
      <ul class="versions">${earlier.map(row).join('')}
      </ul>
`
    : ''
}
      <details>
        <summary>Check the file (optional)</summary>
        <p>SHA-256 of ${FILE}</p>
        <code>${sha(main)}</code>${older ? `\n        <p>SHA-256 of ${FILE_32}</p>\n        <code>${sha(older)}</code>` : ''}
      </details>
    </main>

    <footer>
      <div class="foot-inner">
        <span>iPhone: not out yet</span>
        <nav><a href="${SITE}/privacy">Privacy and terms</a></nav>
      </div>
    </footer>
  </body>
</html>
`;

writeFileSync(new URL('public/index.html', import.meta.url), html);
console.log(`Page written: ${latest.tag_name}, and ${earlier.length} earlier`);
