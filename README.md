# Revivaa releases

The Android app of Revivaa, a social network for side quests. Get it from the download page: https://revivaa.itsmani.xyz

| Address                                                | Gives                                             |
| ------------------------------------------------------ | ------------------------------------------------- |
| https://revivaa-releases.itsmani.xyz                   | a page with the newest version and earlier ones   |
| https://revivaa-releases.itsmani.xyz/revivaa.apk       | the newest version (64-bit, nearly every phone)   |
| https://revivaa-releases.itsmani.xyz/revivaa-32bit.apk | the newest version for older phones               |
| https://revivaa-releases.itsmani.xyz/v1.22.1/…         | one version                                       |
| https://revivaa-releases.itsmani.xyz/all               | every version                                     |

The files belong to this repository's GitHub releases. The addresses above are a small Vercel project (`vercel.json`) that
points to them, so links people have keep working if the files ever move.

To publish a version, attach both files, with exactly these names, and mark it as the latest:

```bash
gh release create v1.22.1 revivaa.apk revivaa-32bit.apk --repo manicdon7/revivaa-releases --title 1.22.1 --latest
```

The page writes itself: a workflow (`.github/workflows/page.yml`) runs `build.mjs` whenever a release is published, edited or
removed, and the push puts it live. Change the words or the layout in `build.mjs`, never in `public/index.html`.
`public/assets/site.css` and the pictures are copies of the website's (`revivaa-api/public/assets`); what only this page needs is
in `releases.css`. The fonts, Schibsted Grotesk and Young Serif, are under the SIL Open Font License.
