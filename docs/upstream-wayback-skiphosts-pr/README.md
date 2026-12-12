# Upstream PR: a `skipHosts` option for Wayback Link Preserver

Drafted 12 December 2026. **Not submitted.** Everything needed is here:
`skiphosts.patch` (the change), `PR.md` (title and body), and `test-skiphosts.js` (the tests).

Upstream: https://github.com/gunnarr/wayback-link-preserver (MIT).
Patch is against `main` as at 12 December 2026, whose
`static/js/wayback-link-preserver.js` is byte-identical to the copy deployed on
southallstories.uk.

## Why we want it upstream

Our own fix is CSS in this plugin (`static/css/southall-link-fixes.css`): it hides the symptom
for a list of hosts. It does not stop the plugin making pointless network requests to X on every
page load, it does not help anyone else running the plugin, and it has to be maintained by hand.
The upstream change fixes the cause.

Keep the CSS until an upstream release lands, then remove it.

## How to submit

1. Fork `gunnarr/wayback-link-preserver` to the `davidmarsden` account.
2. Clone the fork, branch, then `git apply /path/to/skiphosts.patch`.
3. Run the tests: `node test-skiphosts.js static/js/wayback-link-preserver.js`.
4. Commit, push, open the PR with the title and body in `PR.md`.

I could not do steps 1 and 2 from the session: it has no write access to an account-level fork.

## What the patch does

| File | Change |
|---|---|
| `static/js/wayback-link-preserver.js` | Adds `DEFAULT_SKIP_HOSTS`, three helpers (`parseHostList`, `normalizeHosts`, `hostMatches`), a `skipHosts` config entry, and one `continue` in `collectLinks()` |
| `layouts/partials/wayback-link-preserver.html` | Passes `wlp_skip_hosts` through to the script |
| `config.json`, `plugin.json` | Adds the `wlp_skip_hosts` setting |
| `README.md` | Documents the limitation, the default list and the setting |

Skipped links are skipped entirely — not probed, not marked, not looked up against the Wayback
Machine. Matching is on a dot boundary, so `www.x.com` matches and `x.com.example.net` does not.

## Points the maintainer may push back on

- **A non-empty default list changes behaviour for existing users.** That is the point — the
  false strikethroughs stop — but it is a behaviour change in a patch release. If they would
  rather ship an empty default, delete the entries from `DEFAULT_SKIP_HOSTS`; nothing else needs
  to change.
- **The default list is a judgement call.** It covers the hosts most often cited in posts. It is
  not exhaustive and will drift as sites change their policies, which is why the setting exists.
- **`skipDefaultHosts`** is available to direct users of the script but is not exposed as a
  Micro.blog setting, to avoid a confusing second control in the UI.
