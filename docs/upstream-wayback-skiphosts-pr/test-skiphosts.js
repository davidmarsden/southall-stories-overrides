// Extracts the three new helpers from the patched plugin and exercises them.
const fs = require("fs");
const src = fs.readFileSync(process.argv[2], "utf8");
function grab(name) {
  const i = src.indexOf("function " + name + "(");
  if (i < 0) throw new Error("not found: " + name);
  let d = 0, j = src.indexOf("{", i);
  for (let k = j; k < src.length; k++) {
    if (src[k] === "{") d++;
    else if (src[k] === "}") { d--; if (d === 0) return src.slice(i, k + 1); }
  }
}
const DEFAULTS = JSON.parse(
  "[" + src.split("var DEFAULT_SKIP_HOSTS = [")[1].split("];")[0]
           .replace(/,\s*$/, "") + "]"
);
eval(grab("parseHostList") + grab("normalizeHosts") + grab("hostMatches"));

let fail = 0;
const is = (got, want, label) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) { fail++; console.log("FAIL " + label + ": got " + JSON.stringify(got) + " want " + JSON.stringify(want)); }
  else console.log("  ok  " + label);
};

console.log("defaults:", DEFAULTS.join(", "));

is(parseHostList("a.com, b.com  c.com"), ["a.com","b.com","c.com"], "parse string");
is(parseHostList(["a.com"]), ["a.com"], "parse array");
is(parseHostList(""), [], "parse empty");
is(parseHostList(undefined), [], "parse undefined");

is(normalizeHosts([" X.COM ", "https://y.com/path", ".z.com", "", "x.com"]),
   ["x.com","y.com","z.com"], "normalize: case, scheme, path, dot, blank, dupe");

const list = normalizeHosts(DEFAULTS.concat(parseHostList("whatdotheyknow.com")));
is(hostMatches("x.com", list), true,  "exact host");
is(hostMatches("www.x.com", list), true,  "subdomain");
is(hostMatches("mobile.twitter.com", list), true,  "nested subdomain");
is(hostMatches("www.whatdotheyknow.com", list), true,  "user-added host");
is(hostMatches("example.com", list), false, "unrelated host");
is(hostMatches("notx.com", list), false, "suffix must be on a dot boundary");
is(hostMatches("x.com.evil.net", list), false, "host embedded in another domain");
is(hostMatches("fakex.com", list), false, "no bare substring match");

// Internationalized domains must canonicalize to the punycode form that
// collectLinks() reads from new URL(a.href).hostname.
is(normalizeHosts(["münich.example"])[0], "xn--mnich-kva.example", "IDN to punycode");
is(normalizeHosts(["xn--mnich-kva.example"])[0], "xn--mnich-kva.example", "punycode unchanged");
is(hostMatches("xn--mnich-kva.example", normalizeHosts(["münich.example"])), true, "IDN matches");
is(hostMatches("www.xn--mnich-kva.example", normalizeHosts(["MÜNICH.example"])), true, "IDN subdomain, mixed case");
is(normalizeHosts(["example.com:8080"])[0], "example.com", "port stripped");
is(normalizeHosts(["not a host!!"]).length, 1, "unparseable entry kept, not dropped");

console.log(fail ? "\n" + fail + " FAILURE(S)" : "\nall assertions passed");
process.exit(fail ? 1 : 0);
