**Title:** Add a `skipHosts` option, and skip hosts that refuse cross-origin requests by default

---

### The problem

The liveness probe treats a rejected `fetch` as evidence that a server is gone:

```js
return fetch(url, opts)
  .then(function () { /* alive */ })
  .catch(function () { /* broken */ });
```

That is a good proxy for an expired domain or a dead server. But a rejection does not only mean
"gone" — it also happens when a host refuses cross-origin requests from other origins as a matter
of policy. X, Facebook, LinkedIn, Instagram and others all do.

So a link to a live X post rejects, the plugin concludes the page is dead, asks the Wayback
Machine, finds no snapshot (X posts are rarely archived), and renders a working citation as:

- `text-decoration-line: underline line-through`, and
- a red broken-link badge after it.

The reader sees a struck-through source. On a site whose credibility rests on its citations, that
is worse than having no plugin.

The README is candid about the 404 limitation:

> Limitation: A server returning HTTP 404 still "responds", so this method cannot detect
> individual deleted pages on an otherwise healthy server.

This is the mirror image: a page that is fine, reported as dead. There is currently no setting
that helps — `wlp_liveness_timeout` does not, because the host is not slow, it is refusing.

### The change

A `skipHosts` list of hosts that are never checked: not probed, not marked, and not queried
against the Wayback Machine.

- **A default list** of hosts known to refuse cross-origin requests: `x.com`, `twitter.com`,
  `facebook.com`, `instagram.com`, `threads.net`, `linkedin.com`, `reddit.com`, `bsky.app`.
- **A Micro.blog setting**, "Additional hosts to skip", taking a comma-separated list. Entries are
  added to the default list rather than replacing it.
- **`skipDefaultHosts: true`** for direct users of the script who want to start from empty. Not
  exposed as a Micro.blog setting, to avoid a second confusing control in the UI.

Matching covers the host and any subdomain on a dot boundary, so `www.x.com` and
`mobile.twitter.com` are skipped while `notx.com` and `x.com.example.net` are not.

Input is forgiving: case, a pasted scheme or path, a leading dot, blanks and duplicates are all
handled, so `https://Example.com/foo` and `.example.com` both resolve to `example.com`.

### Implementation

One `continue` in `collectLinks()` does the work, so skipped links never enter either phase and
cost no requests. The rest is the config entry, three small helpers, and the Micro.blog wiring.
Written in the same ES5 style as the surrounding file — `var`, function declarations, `indexOf`
rather than `endsWith` — so it needs no transpilation and matches what is already there.

### Tests

`test-skiphosts.js` extracts the three helpers and exercises them: list parsing from a string and
an array, normalisation of case, scheme, path, leading dot, blanks and duplicates, and host
matching including the boundary cases above. All pass.

I have run `node --check` on the patched script and validated both JSON files.

### A note on the default list

Shipping a non-empty default changes behaviour for existing users: links that were struck through
stop being struck through. That is the fix, but it is a behaviour change, so say the word if you
would rather ship an empty default — delete the entries from `DEFAULT_SKIP_HOSTS` and nothing else
needs to change.

The list is also a judgement call and will drift as sites change their policies, which is the
reason for making it configurable rather than hard-coded.

Thanks for the plugin — the archive fallback is genuinely useful, which is why the false positives
were worth fixing rather than switching it off.
