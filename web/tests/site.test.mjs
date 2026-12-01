import assert from "node:assert/strict";
import { access, readFile, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(import.meta.dirname, "..");
const html = await readFile(join(root, "index.html"), "utf8");
const css = await readFile(join(root, "styles.css"), "utf8");
const script = await readFile(join(root, "script.js"), "utf8");
const product = await readFile(join(root, "..", "PRODUCT.md"), "utf8");
const ogSource = await readFile(join(root, "assets/og/src/og-default.html"), "utf8");
const ogImage = await readFile(join(root, "assets/og/og-default.png"));

// Visible words only, for wording checks: drop the JSON-LD block, then split
// on tags. This is test input from our own file, not sanitization.
const ldStart = html.indexOf('<script type="application/ld+json">');
const ldEnd = html.indexOf("</script>", ldStart) + "</script>".length;
const text = (html.slice(0, ldStart) + html.slice(ldEnd)).split(/<[^>]*>/).join(" ").split(/\s+/).join(" ");
const ids = [...html.matchAll(/\sid="([a-z0-9-]+)"/gi)].map((match) => match[1]);
const internalHashes = [...html.matchAll(/(?:href|aria-describedby|aria-controls|aria-labelledby)="#?([a-z0-9-]+)"/gi)]
  .filter((match) => !/^(?:https?|mailto)/.test(match[1]))
  .map((match) => match[1]);
const localRefs = [
  ...html.matchAll(/\s(?:src|href|poster|srcset|data-poster-[a-z-]+)="((?:assets\/|favicon\.ico)[^"#?\s]*)/g),
].map((match) => match[1]);
const cssRefs = [...css.matchAll(/url\("(assets\/[^"?]+)"\)/g)].map((match) => match[1]);

/** The device card for one product, by its id (vocamac, vocaphone, ...). */
function card(id) {
  const start = html.indexOf(`id="${id}"`);
  assert.ok(start > 0, `missing device card #${id}`);
  const end = html.indexOf("</article>", start);
  return html.slice(start, end);
}

/** Rows of the product table in PRODUCT.md: name, status, license. */
function productRows() {
  const rows = [];
  for (const line of product.split("\n")) {
    const match = line.match(/^\| \[(Voca\w+)\]\([^)]+\) \| ([^|]+) \|[^|]*\|[^|]*\| ([^|]+) \|$/);
    if (match) rows.push({ name: match[1], status: match[2].trim(), license: match[3].trim() });
  }
  return rows;
}

test("every product card follows PRODUCT.md for status and license", () => {
  const rows = productRows();
  assert.deepEqual(rows.map((row) => row.name).sort(), ["VocaGateway", "VocaLinux", "VocaMac", "VocaPhone", "VocaWin"]);
  for (const row of rows) {
    const body = card(row.name.toLowerCase());
    assert.match(body, new RegExp(`<h3>${row.name}</h3>`));
    const license = row.license.replace(/ in the repository$/, "");
    assert.ok(body.includes(license), `${row.name} card must name ${license}`);
    const status = body.match(/class="status [^"]+"><i aria-hidden="true"><\/i>([^<]+)</)?.[1] ?? "";
    if (/^Available now$/i.test(row.status)) assert.equal(status, "available now", row.name);
    else if (/^Beta$/i.test(row.status)) assert.match(status, /^beta\b/, row.name);
    else {
      // VocaPhone: one status per platform.
      for (const word of ["Play", "F-Droid", "TestFlight"]) {
        assert.ok(status.includes(word) && row.status.includes(word.replace("Play", "Google Play")), `${row.name} status needs ${word}`);
      }
    }
  }
  assert.match(product, /^Verified \d{4}-\d{2}-\d{2} against/m);
});

test("keeps the product promises scoped and current", () => {
  assert.match(text, /free and open-source speech-to-text/i);
  assert.match(text, /on-device/i);
  assert.match(text, /gateway optional|optional self-hosted VocaGateway|The gateway is optional/i);
  assert.match(text, /audio leaves the client/i);
  assert.match(text, /trusted LAN, an encrypted private network, or HTTPS/);
  assert.match(text, /Not on-device:/);
  assert.match(text, /no Voca speech cloud/i);
  assert.doesNotMatch(text, /free forever/i);
  // "Local" is not a stand-in for on-device (VocaHQ/vocahq#36).
  assert.match(text, /on-device first/i);
  assert.doesNotMatch(text, /\blocal[- ]first\b/i);
  assert.doesNotMatch(text, /\b\d[\d,.]*k?\s+(?:GitHub\s+)?stars\b/i, "no hard-coded star counts");
  assert.doesNotMatch(text, /voca (?:cloud|api) (?:service|account)/i);
  // Version numbers live in PRODUCT.md, not on the page, so it never goes stale.
  assert.doesNotMatch(html, /\bv\d+\.\d+\.\d+/);
  assert.doesNotMatch(html, /\/releases\/tag\//);
});

test("labels VocaWin as an unsigned beta, never a shipping build", () => {
  const body = card("vocawin");
  assert.match(body, /Unsigned Windows beta/);
  assert.match(body, /not a signed shipping build/);
  assert.match(body, /publisher is unknown/);
  assert.match(html, /"name": "VocaWin", "url": "https:\/\/vocawin\.com\/", "description": "Unsigned Windows speech-to-text beta\."/);
  assert.doesNotMatch(html, /VocaWin[^<]{0,80}(?:Microsoft Store|signed build|code-signed)/i);
  // There are no VocaWin screenshots: its demo is the real overlay, labelled.
  const demo = html.slice(html.indexOf('id="demo-windows"'), html.indexOf("</figure>", html.indexOf('id="demo-windows"')));
  assert.match(demo, /real overlay, rendered/);
  assert.match(demo, /no screenshots yet/);
});

test("routes every product to its site, source, and install paths", () => {
  const sites = {
    vocamac: "https://vocamac.com/",
    vocaphone: "https://vocaphone.vocahq.com/",
    vocalinux: "https://vocalinux.com/",
    vocawin: "https://vocawin.com/",
    vocagateway: "https://vocagateway.vocahq.com/",
  };
  for (const [id, site] of Object.entries(sites)) {
    const body = card(id);
    assert.ok(body.includes(`href="${site}"`), `${id} links its site`);
    assert.ok(body.includes(`href="https://github.com/VocaHQ/${id}"`), `${id} links its source`);
    assert.ok(html.includes(`<a href="${site}" rel="noopener noreferrer">`), `${id} is in the footer or family strip`);
  }
  const phone = card("vocaphone");
  assert.match(phone, /href="https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.vocahq\.vocaphone"/);
  assert.match(phone, /href="https:\/\/f-droid\.org\/packages\/com\.vocahq\.vocaphone\/"/);
  assert.match(phone, /href="https:\/\/testflight\.apple\.com\/join\/wd85wQ3W"/);
  assert.match(phone, /href="https:\/\/vocaphone\.vocahq\.com\/iphone\/"/);
  assert.match(phone, /Android 13\+/);
  assert.match(phone, /iOS 17\+/);
  assert.match(card("vocawin"), /href="https:\/\/github\.com\/VocaHQ\/vocawin\/releases"/);
  assert.match(card("vocagateway"), /audio leaves the client/);
});

test("shows only real, labelled product evidence", () => {
  const labels = [...html.matchAll(/<b>(real [^<]+)<\/b>/g)].map((match) => match[1]);
  assert.ok(labels.length >= 6, "every device demo and the privacy proof carry a real-capture label");
  for (const label of labels) {
    assert.match(label, /^real (?:capture|render|screenshot|app UI, composited|overlay, rendered)$/);
  }
  assert.match(html, /<summary>About these clips/);
  assert.match(html, /composited onto a drawn desktop and editor/);
  for (const image of html.matchAll(/<img\b[^>]*>/g)) {
    assert.match(image[0], /\salt="/, `image without alt: ${image[0]}`);
  }
  for (const video of html.matchAll(/<video\b[^>]*>/g)) {
    for (const attribute of ["muted", "playsinline", 'preload="none"', "poster=", "data-loop"]) {
      assert.ok(video[0].includes(attribute), `video needs ${attribute}`);
    }
  }
});

test("references only existing local assets and stays light", async () => {
  for (const asset of new Set([...localRefs, ...cssRefs])) {
    await access(join(root, asset));
  }
  assert.ok(cssRefs.includes("assets/brand/paper-dots.svg"));
  assert.ok(cssRefs.includes("assets/brand/paper-dots-dark.svg"));
  assert.ok(localRefs.includes("favicon.ico"));
  for (const asset of new Set(localRefs.filter((path) => path.startsWith("assets/media/")))) {
    const { size } = await stat(join(root, asset));
    assert.ok(size < 260_000, `${asset} is ${size} bytes`);
  }
  // Eager images (no loading="lazy") are the only pictures in the first load.
  const eager = [...html.matchAll(/<img\b(?![^>]*loading="lazy")[^>]*src="(assets\/[^"]+)"/g)].map((match) => match[1]);
  let bytes = html.length + css.length + script.length;
  for (const asset of eager) bytes += (await stat(join(root, asset))).size;
  bytes += (await stat(join(root, "assets/media/mac-dictation-live-poster.webp"))).size;
  assert.ok(bytes < 400_000, `initial load is ${bytes} bytes`);
});

test("keeps core metadata and schema aligned with the page", () => {
  assert.match(html, /<title>VocaHQ: private speech-to-text on every device you own<\/title>/);
  assert.match(html, /property="og:title" content="VocaHQ: private speech-to-text on every device you own"/);
  assert.match(html, /name="twitter:title" content="VocaHQ: private speech-to-text on every device you own"/);
  assert.doesNotMatch(html, /<title>[^<]*—/);
  assert.match(html, /<link rel="canonical" href="https:\/\/vocahq\.com\/"/);
  assert.match(html, /property="og:url" content="https:\/\/vocahq\.com\/"/);
  assert.match(html, /property="og:image" content="https:\/\/vocahq\.com\/assets\/og\/og-default\.png"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /hello@vocahq\.com/);
  assert.match(html, /href="https:\/\/discord\.gg\/t6muquAJbm"/);
  assert.match(html, /href="https:\/\/x\.com\/vocahq"/);
  assert.match(html, /href="https:\/\/github\.com\/VocaHQ"/);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const types = schema["@graph"].map((node) => node["@type"]);
  assert.deepEqual(types, ["Organization", "WebSite", "ItemList"]);
  const items = schema["@graph"][2].itemListElement.map((item) => item.name).sort();
  assert.deepEqual(items, ["VocaGateway", "VocaLinux", "VocaMac", "VocaPhone", "VocaWin"]);
  assert.match(html, /"description": "Beta self-hosted gateway for shared compute\."/);
});

test("keeps the social card aligned with its source", () => {
  assert.match(ogSource, /src="\.\.\/\.\.\/illustrations\/voca-ecosystem-map\.png"/);
  assert.equal(ogImage.readUInt32BE(16), 1200);
  assert.equal(ogImage.readUInt32BE(20), 630);
});

test("credits the grant programs in their own section", () => {
  assert.match(html, /<section class="supporters-section" id="supporters" aria-labelledby="supporters-title">/);
  assert.match(html, /id="supporters-title">Supported by</);
  assert.match(html, /href="https:\/\/elevenlabs\.io\/startup-grants"[^>]*>[\s\S]{0,240}alt="ElevenLabs Grants"/);
  assert.match(html, /href="https:\/\/claude\.com\/programs\/startups"[^>]*>[\s\S]{0,120}src="assets\/partners\/anthropic-wordmark\.svg"[^>]*alt="Anthropic"[\s\S]{0,120}Claude Startups/);
  assert.doesNotMatch(html, /footer-support/);
  assert.doesNotMatch(html, /backed by (?:elevenlabs|anthropic|claude)/i);
  // Both logos are dark artwork: they sit on a fixed light plate in dark mode.
  assert.match(css, /\.supporter-logo\s*\{[^}]*background:\s*#fffdf7/);
});

test("has unique ids, landmarks, and resolvable in-page links", () => {
  assert.equal(new Set(ids).size, ids.length, "duplicate id found");
  for (const hash of internalHashes) {
    assert.ok(ids.includes(hash), `missing in-page target #${hash}`);
  }
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1, "page must have one h1");
  assert.match(html, /class="skip-link" href="#main"/);
  assert.match(html, /<main id="main">/);
  assert.match(html, /<header class="menu-bar"/);
  assert.match(html, /<footer class="site-footer">/);
  assert.match(html, /<nav id="site-navigation" class="site-nav" aria-label="Main navigation"/);
});

test("keeps accessible no-script fallbacks and behaviour hooks", () => {
  assert.ok((html.match(/<details\b/g) ?? []).length >= 6, "FAQ uses native details");
  assert.match(html, /<div class="faq-list">\s*<details open>/);
  assert.match(html, /class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-navigation" data-menu-toggle/);
  assert.match(script, /event\.key === "Escape"/);
  assert.match(script, /returnFocus: true/);
  assert.match(script, /menuToggle\.focus\(\)/);
  assert.match(script, /prefers-reduced-motion: reduce/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  // Pause motion: a real toggle, shown only when motion can run.
  assert.match(html, /class="motion-toggle" type="button" aria-pressed="false" data-motion-toggle hidden/);
  assert.match(script, /toggle\.hidden = false/);
  // The device rail only exists once script can drive it, and the other
  // panels start hidden, so no button is ever dead.
  assert.match(html, /data-device-rail hidden>/);
  const panels = [...html.matchAll(/<figure [^>]*data-device-panel[^>]*>/g)].map((match) => match[0]);
  assert.equal(panels.length, 5);
  assert.ok(!/\shidden>/.test(panels[0]), "first panel shows without script");
  for (const panel of panels.slice(1)) assert.match(panel, /\shidden>$/);
  const buttons = [...html.matchAll(/aria-controls="(demo-[a-z]+)" data-device-button/g)].map((match) => match[1]);
  assert.deepEqual(buttons, ["demo-mac", "demo-android", "demo-iphone", "demo-linux", "demo-windows"]);
  assert.match(script, /tourStopped = true/);
});

test("keeps the three how-it-works steps in normal flow", () => {
  assert.equal((html.match(/data-flow-story/g) ?? []).length, 3);
  assert.equal((html.match(/<p class="step-n">0[123]<\/p>/g) ?? []).length, 3);
  assert.doesNotMatch(css, /\.step(?:-n)?\s*\{[^}]*position\s*:\s*absolute/i);
});

test("keeps the visual and hosting boundaries explicit", () => {
  assert.doesNotMatch(css, /gradient/i);
  assert.doesNotMatch(html, /gradient\(/i);
  assert.doesNotMatch(html, /netlify|vercel|cloudflare pages/i);
  assert.match(css, /@media \(prefers-color-scheme: dark\)/);
  assert.match(css, /overflow-x:\s*(?:hidden|clip)/);
  // Marks are drawn with currentColor so no icon vanishes on the dark theme.
  const sprite = html.match(/<svg class="mark-sprite"[\s\S]*?<\/svg>/)[0];
  assert.doesNotMatch(sprite, /fill="#/);
  assert.doesNotMatch(html, /<img[^>]+src="assets\/icons\//);
});

test("the typed wordmark keeps an accessible name and lists the scripts it types", () => {
  const hero = html.slice(html.indexOf('<h1 id="hero-title"'), html.indexOf("</h1>"));
  assert.match(hero, /<span class="wordmark-word" aria-hidden="true">/, "the animated word is hidden from screen readers");
  assert.match(hero, /<span class="sr-only">voca: /, "the heading still reads as voca");
  const chips = [...html.matchAll(/<li lang="([a-z]+)" data-lang="\1">/g)].map((match) => match[1]);
  const typed = [...script.matchAll(/\["[^"]+", "([a-z]+)"\]/g)].map((match) => match[1]);
  assert.deepEqual(chips, typed, "every typed script has a language chip, in the same order");
  assert.match(script, /motionAllowed\(\) && inView\.get\(node\) === true/, "typing only runs on screen with motion allowed");
});
