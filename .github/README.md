# OFFLINE Agency open-source documentation

Source of [docs.offlineagency.com](https://docs.offlineagency.com/), the guides to the open-source packages published by [OFFLINE Agency](https://github.com/offline-agency): Laravel and PHP packages, Vue 3 components and a PostgreSQL extension.

Each guide names the exact release or commit it describes. Earlier releases keep their own pages.

> The `README.md` in the repository root is the home page of the site, not this file.

## Report a problem

- **A guide is wrong or unclear:** [open an issue here](https://github.com/offline-agency/oa-doc-osp/issues). "Report an issue" on each guide page does the same with the page already filled in.
- **A package has a bug:** open an issue in the repository of that package.
- **A security problem:** follow the security policy of the package. The "Project facts" section of its guide links to it, or says when there is none.

## Run the site locally

You need Node 24.13 or a later 24 release, and npm 11.6.2 or a later 11 release.

```bash
npm ci
npm run docs:dev
```

Before opening a pull request, run the full check and look at the built site on http://127.0.0.1:4175:

```bash
npm run docs:verify
npm run docs:preview
```

`docs:verify` checks content and versions, runs the tests, builds the site and checks its links and metadata.

## Where things are

| Path | Content |
| --- | --- |
| `*.md` and package folders in the root | Current guides |
| `versioned/` | Pages of each documented release. Do not edit them by hand |
| `maintenance/package-sources.json` | Packages, documented releases and catalog data |
| `maintenance/package-signals.json` | Latest release, downloads and stars |
| `.vuepress/` | Site configuration, layout and styles (VuePress 2, Vue 3) |
| `scripts/` | Import, versioning and check scripts |

## Correct a guide

1. Check where the text comes from. If the page has `importedFrom` in its frontmatter, as in the Laravel Cart guide, correct it in the package repository: the next release brings it here.
2. Otherwise edit the guide in the root, then update its versioned copy and the revision dates:

   ```bash
   npm run docs:version -- --package laravel-webex --refresh
   node scripts/content-history.mjs --update
   ```

3. Run `npm run docs:verify` and open a pull request to `master`.

To document a new release or add a package, follow the [maintenance guide](../maintenance/README.md).

## License

| What | License |
| --- | --- |
| Site code and scripts, and the code examples in the guides | [MIT](../LICENSE) |
| Text of the guides and images made for them | [CC BY 4.0](../LICENSE-docs) |

To reuse a guide, credit OFFLINE Agency, link to the page and to the license, and say if you changed the text.

These licenses do not cover:

- **Names, logos and trademarks** of OFFLINE Agency, its products and third parties.
- **Material from package repositories**, such as README files and changelogs in `versioned/`, imported guides and their examples. It keeps the license of the package it comes from, when there is one.
- **Third-party files** that carry their own license, such as `.vuepress/public/assets/vue3-burger-menu/v1/LICENSE.txt`.

The packages are licensed separately: each guide shows the license of its package, or says when there is none.

## Need help with a project?

We can help you integrate or extend these packages, or develop custom software around them. This is a professional service: [talk to us](https://offlineagency.it/en/contact/?utm_source=github&utm_medium=referral&utm_campaign=oa-doc-osp#write-message).
