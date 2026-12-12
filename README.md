# Southall Stories overrides

Micro.blog plugin candidate for Southall Stories, layered on the Microwave base theme.

**Status: test candidate.** See `docs/production-checklist.md` for what is confirmed and what remains. The existing custom theme remains authoritative until a test blog build passes. This repository contains the selected editorial layouts, mobile navigation and Southall styles. Some dependencies, including archive templates and inherited partials, require verification.

## Test procedure

1. On `davidmarsden-test`, retain an export and note the current theme/plugin configuration.
2. Install this repository as a Micro.blog plugin using the GitHub repository URL, with Microwave selected as the base theme.
3. Rebuild and inspect logs. Verify homepage, article, category, archive, search, mobile navigation, social metadata and light/dark colours.
4. If broken, disable the plugin and restore the original test configuration. Do not enable it on southallstories.uk yet.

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

The list is deliberately narrow: only hosts known to refuse cross-origin requests. Genuine link rot
is still marked everywhere else, and the green "View archived copy" badge is never suppressed,
because that only appears when a snapshot really exists. To add a host, add it to **both** blocks
in the file.

## Ownership

The plugin owns Southall-specific templates and assets. Micro.blog owns content and configuration. Microwave owns inherited assets. Third-party plugins (SocialSpec, Search Space, Collections) remain separately managed.

Migration research and audit: https://github.com/davidmarsden/southall-stories-uk/pull/5
