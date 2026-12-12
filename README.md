# Southall Stories overrides

Micro.blog plugin for Southall Stories, layered on the Microwave base theme.

**Status: live on southallstories.uk** (version 0.3.7, confirmed working on 12 December 2026). It provides the editorial layouts, homepage, archive, mobile navigation and Southall styles. `docs/production-checklist.md` records the November 2026 migration from the old custom theme and is kept for reference.

## Making changes

1. Work on a branch and bump `version` in `plugin.json`.
2. If the change is large, try it on `davidmarsden-test` first: install the plugin from this repository's GitHub URL, with Microwave as the base theme, rebuild and check the build log.
3. Merge to `main`. Micro.blog installs the plugin from `main`, so a merge reaches the live site at its next plugin update and rebuild.
4. Check the homepage, an article, a category page, the archive and search, at desktop and phone width, in light and dark mode. To roll back, revert the commit on `main` and rebuild.

## Post summaries

Each post's summary (the Summary field in Micro.blog's post editor, stored as `summary` in the post's front matter) is shown in three places, through `layouts/partials/post-summary.html`:

- the homepage lead story (up to 320 characters) and "Latest stories" cards (up to 180), falling back to the opening of the post when there is no summary;
- the archive (`/archive/`), under each headline (up to 260 characters), only when a summary is set;
- social link previews and the page description, through `layouts/partials/head.html`.

To change the lengths or the fallback, edit the `partial "post-summary.html"` calls in `layouts/index.html` and the two `list.archivehtml.html` templates. Archive summary styling is `.ss-archive-summary` in `static/css/southall-browse.css`.

## Data pages

The homepage has a "Data pages" section (`layouts/partials/data-pages.html`) linking to data.southallstories.uk. To add a data page, copy one card in that partial. The menu link comes from the "Data pages" page in Micro.blog, not from the plugin.

## Link fixes

`static/css/southall-link-fixes.css` is loaded last, after `plugins_css`, so it overrides
third-party plugin styles on cascade order.

It currently does one thing: it stops the **Wayback Link Preserver** plugin striking through
working links. That plugin tests a link by running `fetch(url, {mode: "no-cors"})` and treats a
rejected promise as proof the server is gone. Hosts that refuse cross-origin requests as a matter
of policy — X, WhatDoTheyKnow, Facebook and others — reject it while being perfectly alive, and
because their pages are rarely archived the plugin finds no snapshot and marks the link broken.
The plugin has no host exclusion setting, so the fix lives here.

A fix for the cause has been proposed upstream — a `skipHosts` option that stops the plugin
probing those hosts at all: https://github.com/gunnarr/wayback-link-preserver/pull/1 (opened
12 December 2026). The patch, its tests and the PR text are in
`docs/upstream-wayback-skiphosts-pr/`. **Keep this CSS until that lands in a released version
of the plugin, then delete the file and its `<link>` in `layouts/partials/head.html`.** If the
PR is rejected, the CSS stays for good and this note should say so.

The list is deliberately narrow: only hosts known to refuse cross-origin requests. Genuine link rot
is still marked everywhere else, and the green "View archived copy" badge is never suppressed,
because that only appears when a snapshot really exists. To add a host, add it to **both** blocks
in the file.

## Ownership

The plugin owns Southall-specific templates and assets. Micro.blog owns content and configuration. Microwave owns inherited assets. Third-party plugins (SocialSpec, Search Space, Collections) remain separately managed.

Migration research and audit: https://github.com/davidmarsden/southall-stories-uk/pull/5
