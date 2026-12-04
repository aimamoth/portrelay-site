// YachtRelay site: static assets, plus date-gated blog posts and byte-range video for Safari.
// blog/schedule.json maps slug -> YYYY-MM-DD (written by portrelay-blog-src/build.py). Before that date a post answers
// 404 (unless ?preview=1, sent with noindex), and the blog index, sitemap.xml and llms.txt leave it out.
const LONG = "public, max-age=2592000, stale-while-revalidate=86400";

async function futureSlugs(env, url) {
  try {
    const r = await env.ASSETS.fetch(new Request(new URL("/blog/schedule.json", url).toString()));
    if (!r.ok) return [];
    const sched = await r.json();
    const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // publish dates are India time (UTC+5:30)
    return Object.keys(sched).filter((k) => sched[k] > today);
  } catch (e) { return []; }
}

function notFound() {
  const html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Not found | YachtRelay AI</title></head>' +
    '<body style="font-family:system-ui,sans-serif;background:#081620;color:#F2ECDF;display:grid;place-items:center;min-height:100vh;margin:0"><div style="text-align:center;padding:24px"><h1 style="font-weight:600">Page not found</h1><p><a style="color:#E7C077" href="/blog/">Read the blog</a> or <a style="color:#E7C077" href="/">go home</a>.</p></div></body></html>';
  return new Response(html, { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

async function rangeVideo(request, env, url) {
  const full = await env.ASSETS.fetch(new Request(url.toString(), { method: "GET" }));
  if (!full.ok) return full;
  const buf = await full.arrayBuffer();
  const size = buf.byteLength;
  const headers = new Headers({ "Content-Type": full.headers.get("Content-Type") || "video/mp4", "Accept-Ranges": "bytes", "Cache-Control": LONG });
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
  if (!m || (m[1] === "" && m[2] === "")) {
    headers.set("Content-Length", String(size));
    return new Response(request.method === "HEAD" ? null : buf, { status: 200, headers });
  }
  let start, end;
  if (m[1] === "") { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  else { start = Number(m[1]); end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(request.method === "HEAD" ? null : buf.slice(start, end + 1), { status: 206, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isGet = request.method === "GET" || request.method === "HEAD";
    if (isGet && /^\/blog\/media\/.+\.(mp4|webm)$/i.test(url.pathname)) return rangeVideo(request, env, url);
    const p = url.pathname.replace(/\.html$/, "").replace(/\/index$/, "/");
    if (isGet && (p.startsWith("/blog") || p === "/sitemap.xml" || p === "/llms.txt")) {
      const future = await futureSlugs(env, url);
      const slug = p.startsWith("/blog/") ? p.slice(6) : "";
      if (slug && future.includes(slug)) {
        if (url.searchParams.get("preview") !== "1") return notFound();
        const pv = await env.ASSETS.fetch(request);
        const out = new Response(pv.body, pv);
        out.headers.set("X-Robots-Tag", "noindex");
        out.headers.set("Cache-Control", "no-store");
        return out;
      }
      if (p === "/blog" || p === "/blog/" || p === "/sitemap.xml" || p === "/llms.txt") {
        const r = await env.ASSETS.fetch(request);
        if (!r.ok || !future.length) return r;
        let body = await r.text();
        for (const f of future) { // slugs are [a-z0-9-] only, so they are safe inside a RegExp
          body = body.replace(new RegExp(String.raw`<url>\s*<loc>[^<]*/blog/${f}</loc>[\s\S]*?</url>\s*`, "g"), "");
          body = body.replace(new RegExp(String.raw`^.*/blog/${f}\).*\n`, "gm"), "");
          body = body.replace(new RegExp(String.raw`<a class="post-card" data-slug="${f}"[\s\S]*?</a>(?=<a class="post-card"|<!-- POSTS_END -->)`, "g"), "");
        }
        if (body.includes("<!-- POSTS_START --><!-- POSTS_END -->")) {
          body = body.replace("<!-- POSTS_END -->", '<p class="lead" style="grid-column:1/-1;text-align:center;color:var(--text-dim)">The first guide publishes on 8 December 2026. New guides every Tuesday and Thursday.</p><!-- POSTS_END -->');
        }
        const out = new Response(body, r);
        out.headers.delete("Content-Length");
        out.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
        return out;
      }
    }
    return env.ASSETS.fetch(request);
  },
};
