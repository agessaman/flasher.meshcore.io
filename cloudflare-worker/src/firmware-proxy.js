/**
 * MeshCore Observer firmware CORS proxy (Cloudflare Worker).
 *
 * The web flasher reads firmware via fetch() for WebSerial flashing, so the
 * bytes must come from a CORS-enabled origin. GitHub release-asset downloads
 * 302-redirect to objects.githubusercontent.com and send no
 * Access-Control-Allow-Origin header, so a cross-origin fetch() is blocked.
 *
 * This Worker proxies a request for /<filename> to the rolling GitHub release
 * and re-serves the bytes with permissive CORS. The flasher builds URLs as
 * `${staticPath}/${filename}` (see flasher.js getFirmwarePath), so only the
 * last path segment matters — the Worker can be mounted at a subdomain root
 * (observer-fw.gessaman.com/*) or any subpath (files.gessaman.com/observer/*).
 *
 * RELEASE_BASE is configurable via a wrangler [vars] entry so the repo/tag can
 * change without editing code.
 *
 * GET /releases additionally serves the flasher's release feed: one entry per
 * (channel x role), synthesized from the GitHub releases named in the
 * RELEASE_FEED [vars] entry. The flasher's per-firmware Version dropdown is
 * driven by this feed (config.releasesUrl -> here); channel order in
 * RELEASE_FEED is the dropdown order, so the stable channel MUST be first
 * (flasher.js picks the first version key as the default selection).
 */

const DEFAULT_RELEASE_BASE =
  "https://github.com/agessaman/MeshCore/releases/download/observer-mqtt-latest";

// Version label parsed from asset filenames
// ("<env>-v1.16.0[-<channel-tag>]-<hash>[-merged].bin"). The optional lowercase
// channel tag ("-dev") is a filename differentiator only — the dropdown label
// stays capture 1 + the channel's suffix var. No label lives in configuration:
// a hardcoded label goes stale silently at every version bump, and the assets
// already carry the truth.
const VERSION_RE = /-(v\d+\.\d+\.\d+(?:\.\d+)?)(?:-[a-z]+)?-[0-9a-f]{7,8}(?:-merged)?\.bin$/;

// Feed `type` must match the `github.type` values used in the flasher's
// config.json; the role is derived from the env name embedded in the filename.
const ROLE_TYPES = [
  ["observer-repeater", "_repeater_"],
  ["observer-room-server", "_room_server_"],
  ["observer-companion", "_companion_"],
];

async function buildReleasesFeed(env) {
  let channels = [];
  try {
    channels = JSON.parse(env.RELEASE_FEED || "[]");
  } catch (e) { /* malformed vars -> empty feed, never a 5xx */ }

  const feed = [];
  for (const ch of channels) {
    // A failing channel is skipped rather than failing the feed, so a GitHub
    // API blip on the dev tag cannot empty the stable device list (and vice
    // versa). Whatever channels succeed are returned, order preserved.
    try {
      const resp = await fetch(
        `https://api.github.com/repos/agessaman/MeshCore/releases/tags/${ch.tag}`,
        {
          headers: { "User-Agent": "meshcore-firmware-proxy" },
          cf: { cacheEverything: true, cacheTtl: 300 },
        },
      );
      if (!resp.ok) continue;
      const rel = await resp.json();

      // The rolling release retains KEEP_BUILDS=2 hash generations of every
      // asset. The flasher takes matching files in array order, so serving both
      // generations risks flashing the older build. Dedupe to the newest asset
      // per env + wipe/update variant, by created_at — the key strips version,
      // channel tag, and hash so that renames across a version bump or a
      // filename-scheme change still collapse to one (the newest) file.
      const newest = new Map();
      for (const a of rel.assets || []) {
        const key = a.name.replace(/-v[\d.]+(?:-[a-z]+)?-[0-9a-f]{7,8}((?:-merged)?\.bin)$/, "-*$1");
        const prev = newest.get(key);
        if (!prev || new Date(a.created_at) > new Date(prev.created_at)) {
          newest.set(key, a);
        }
      }
      const assets = [...newest.values()];

      // Label = version parsed from the first matching asset + channel suffix.
      // No match -> skip the channel entirely; never emit a guessed label.
      let label = null;
      for (const a of assets) {
        const m = VERSION_RE.exec(a.name);
        if (m) { label = m[1] + (ch.suffix || ""); break; }
      }
      if (!label) continue;

      for (const [type, token] of ROLE_TYPES) {
        const files = assets
          .filter((a) => a.name.includes(token))
          .map((a) => ({ name: a.name, url: `${ch.proxy}/${a.name}` }));
        if (files.length) {
          feed.push({ type, version: label, notes: rel.body || "", files });
        }
      }
    } catch (e) { /* skip channel */ }
  }
  return feed;
}

const UA = "meshcore-firmware-proxy";

// Release-asset bytes. The github.com/<repo>/releases/download/<tag>/<name>
// path can 504 indefinitely for one asset while the REST asset endpoint serves
// it fine (seen 2026-11-08), and it is slow (~10 s) on a cold edge. Devices
// OTA through here with an ~8 s header timeout, so prefer the REST endpoint
// and keep the download path only as a fallback.
async function fetchAsset(base, filename, method, env) {
  let via = "download";
  const m = /github\.com\/([^/]+\/[^/]+)\/releases\/download\/([^/]+)\/?$/.exec(base);
  if (m) {
    try {
      const auth = env && env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {};
      const rel = await fetch(`https://api.github.com/repos/${m[1]}/releases/tags/${m[2]}`, {
        headers: { "User-Agent": UA, ...auth },
        cf: { cacheEverything: true, cacheTtl: 60 },
      });
      if (rel.ok) {
        // The download path matches names case-insensitively; keep that contract.
        const want = filename.toLowerCase();
        const asset = ((await rel.json()).assets || []).find((a) => a.name.toLowerCase() === want);
        if (asset) {
          const resp = await fetch(asset.url, {
            method,
            redirect: "follow",
            headers: { "User-Agent": UA, Accept: "application/octet-stream", ...auth },
          });
          if (resp.ok) return { resp, via: "api" };
          via = `api-asset-${resp.status}`;
        } else {
          via = "api-missing";
        }
      } else {
        via = `api-release-${rel.status}`;
      }
    } catch (e) { via = "api-error"; }
  }
  const resp = await fetch(`${base}/${filename}`, {
    method,
    redirect: "follow",
    cf: { cacheEverything: true, cacheTtl: 86400 },
  });
  return { resp, via: via === "download" ? via : `download(${via})` };
}

// Only proxy firmware artifacts; never act as an open redirector/proxy.
const ALLOWED_FILENAME = /^[A-Za-z0-9._-]+\.(bin|uf2|hex|zip)$/;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Max-Age": "86400",
};

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    if (url.pathname === "/releases" || url.pathname.endsWith("/releases")) {
      // Cache the whole feed for 5 min: the unauthenticated GitHub API allows
      // 60 req/hr/IP, and every flasher page load hits this route once the
      // config carries github defs.
      const cacheKey = new Request(`${url.origin}/releases`);
      const cached = await caches.default.match(cacheKey);
      if (cached) return cached;

      const feed = await buildReleasesFeed(env);
      const headers = new Headers(CORS_HEADERS);
      headers.set("Content-Type", "application/json");
      headers.set("Cache-Control", "public, max-age=300");
      const resp = new Response(JSON.stringify(feed), { status: 200, headers });
      ctx.waitUntil(caches.default.put(cacheKey, resp.clone()));
      return resp;
    }

    const filename = url.pathname.split("/").pop() || "";
    if (!ALLOWED_FILENAME.test(filename)) {
      return new Response("Not Found", { status: 404, headers: CORS_HEADERS });
    }

    // Filenames are content-addressed (they embed the git short hash), so the
    // bytes for a given name never change: serve repeats from the edge cache.
    const cacheKey = new Request(`${url.origin}/${filename}`);
    if (request.method === "GET") {
      const hit = await caches.default.match(cacheKey);
      if (hit) return hit;
    }

    const base = (env && env.RELEASE_BASE) || DEFAULT_RELEASE_BASE;
    const { resp, via } = await fetchAsset(base, filename, request.method, env);

    if (!resp.ok) {
      return new Response(`Upstream returned ${resp.status}`, {
        status: resp.status === 404 ? 404 : 502,
        headers: { ...CORS_HEADERS, "X-Upstream": via },
      });
    }

    const headers = new Headers(CORS_HEADERS);
    headers.set("Content-Type", "application/octet-stream");
    headers.set("Cache-Control", "public, max-age=86400, immutable");
    const len = resp.headers.get("Content-Length");
    if (len) headers.set("Content-Length", len);
    headers.set("X-Upstream", via);

    if (request.method === "HEAD") {
      return new Response(null, { status: 200, headers });
    }
    const out = new Response(resp.body, { status: 200, headers });
    ctx.waitUntil(caches.default.put(cacheKey, out.clone()));
    return out;
  },
};
