# Working on this repository

## The short version

1. Open an issue for the change. One change, one issue.
2. Make a branch from `main`: `chapter/virus`, `fix/phone-menu`, `case/bangladesh-bank`.
3. Commit in small steps, with messages that start with a verb: "Add source for the NHS figure".
4. Open a pull request. The checks run by themselves.
5. Read the change once more as a reader would, then squash and merge. `main` publishes itself.

This is called GitHub Flow. It fits a small project with one published version. Longer schemes with a `develop` branch and release branches are made for software with several versions in use at once.

## Checks

`npm run verify` runs the same checks as GitHub: format, lint, types, content tests, build, browser tests. `npm run test:links` visits every source link. That one runs weekly by itself, because websites move and a broken source should not block an unrelated change.

## Settings on GitHub

- **Branch rule for `main`:** require a pull request, require the check called `verify`, block force pushes.
- **Pages:** Settings, Pages, Source: GitHub Actions. Then set the repository variable `PUBLISH_PAGES` to `true`.
  On a free GitHub account, Pages works only while the repository is public.
- **Merging:** allow squash merging only, and delete branches after a merge.

## Correcting a fact

Use the issue form "A fact is wrong". Give the sentence, the source that says otherwise, and the link. Corrections to published facts go into `CHANGELOG.md`.
