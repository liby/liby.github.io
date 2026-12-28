import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { test } from "bun:test";
import { XMLParser } from "fast-xml-parser";
import sharp from "sharp";

const site = "https://liby.github.io";
const read = (path) => readFileSync("dist/" + path, "utf8");
const onDisk = (url) => decodeURI(new URL(url, site).pathname);
const xml = new XMLParser();
const { item: feed, image } = xml.parse(read("rss.xml")).rss.channel;
const sitemap = xml.parse(read("sitemap.xml")).urlset.url.map((entry) => entry.loc);

function elements(html, selector) {
  const matches = [];
  new HTMLRewriter()
    .on(selector, {
      element(element) {
        matches.push({ tag: element.tagName, ...Object.fromEntries(element.attributes) });
      },
    })
    .transform(html);
  return matches;
}

test("every post is discoverable with its published URL and feed order", () => {
  assert.equal(feed.length, globSync("content/posts/*/index.md").length);
  const links = feed.map((item) => item.link);
  const worker = read("sw.js");
  assert.equal(new Set(links).size, links.length);
  const cards = [];
  for (const url of sitemap) {
    const path = onDisk(url);
    const html = read(path + "/index.html");
    assert.equal(elements(html, 'link[rel="canonical"]')[0].href, url);
    if (path === "/" || path.startsWith("/page/")) {
      for (const card of elements(html, "a.card")) cards.push(new URL(card.href, site).href);
    }
  }
  assert.deepEqual(cards.toSorted(), links.toSorted());
  const sameDay = links.filter((url) => url.includes("/2020-08-27-"));
  assert.deepEqual(sameDay, [
    site + "/2020-08-27-about-fu-ta",
    site + "/2020-08-27-quotation-from-a-androgynous",
  ]);
  assert.deepEqual(
    cards.filter((url) => sameDay.includes(url)),
    sameDay.toReversed(),
  );
  for (const item of feed) {
    assert.equal(item.guid, item.link);
    assert.ok(sitemap.includes(item.link));
    assert.ok(worker.includes(JSON.stringify(new URL(item.link).pathname + "/")));
    assert.equal(elements(read(onDisk(item.link) + "/index.html"), "article").length, 1);
  }
});

test("existing slugs, bookmarks and the Homebrew script links survive", () => {
  assert.ok(sitemap.includes(site + "/2021-01-11-change-the-optical-network-terminals-to-bridge"));
  const apfs = read("2022-08-14-use-case-sensitive-apfs-volume/index.html");
  assert.ok(elements(apfs, '[id="具体步骤："]').length);
  const brew = read("2020-05-30-switch-homebrew-to-ustc-mirror/index.html");
  for (const script of ["replace.sh", "restore.sh"]) {
    assert.ok(elements(brew, 'details a[href$="/' + script + '"]').length);
  }
});

test("Pierre renders both themes in the static page", () => {
  const [post] = globSync("2020-05-25-*/index.html", { cwd: "dist" });
  const tokens = elements(read(post), "pre.highlights code span");
  assert.ok(tokens.length);
  for (const token of tokens) {
    assert.match(token.style, /--hls-dark:/);
    assert.match(token.style, /--hls-light:/);
  }
});

test("external links open separately and internal links and assets resolve", () => {
  for (const path of globSync("**/*.html", { cwd: "dist" })) {
    const html = read(path);
    for (const { tag, href, target, rel, src, srcset } of elements(
      html,
      "[href], [src], [srcset]",
    )) {
      if (tag === "a" && /^https?:/.test(href)) {
        assert.equal(target, "_blank", href);
        assert.match(rel, /noopener|noreferrer/);
      }
      const candidates = srcset?.split(", ").map((entry) => entry.split(" ")[0]) ?? [];
      for (const url of [href, src, ...candidates]) {
        if (!url?.startsWith("/")) continue;
        const file = "dist" + onDisk(url);
        assert.ok(
          existsSync(file + "/index.html") || statSync(file, { throwIfNoEntry: false })?.isFile(),
          path + " → " + url,
        );
      }
    }
  }
  assert.equal(existsSync("dist/admin"), false);
  for (const path of [
    "404.html",
    "404/index.html",
    "sw.js",
    ...JSON.parse(read("manifest.webmanifest")).icons.map((icon) => icon.src),
  ]) {
    assert.ok(existsSync("dist/" + path), path);
  }
});

test("both browser icons leave four pixels on each side at 32 px", async () => {
  const icons = elements(read("index.html"), 'link[rel="icon"]');
  assert.deepEqual(icons.map(({ type }) => type).sort(), ["image/png", "image/svg+xml"]);
  for (const { href } of icons) {
    const { info } = await sharp("dist" + onDisk(href))
      .trim({ threshold: 1, lineArt: true })
      .toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height, info.trimOffsetLeft, info.trimOffsetTop], [24, 24, -4, -4]);
  }
});

test("site links share a wide image while the feed keeps its square icon", async () => {
  const home = read("index.html");
  const [cover] = elements(home, 'meta[property="og:image"]');
  const [twitter] = elements(home, 'meta[name="twitter:image"]');
  assert.equal(twitter.content, cover.content);
  const { width, height } = await sharp("dist" + onDisk(cover.content)).metadata();
  assert.deepEqual([width, height], [1200, 630]);
  assert.equal(image.url, site + "/icons/icon-512x512.png");
});

test("the footer leads to the featured profile and uses its public accounts", () => {
  const owner = globSync("content/authors/*.yml")
    .map((path) => Bun.YAML.parse(readFileSync(path, "utf8")))
    .find((author) => author.featured);
  const accounts = owner.social.map(({ url }) => url);
  const home = read("index.html");
  const [author] = elements(home, 'footer a[rel="author"]');
  const profile = read(onDisk(author.href) + "/index.html");
  const links = (html, selector) => elements(html, selector).map((link) => link.href);
  assert.ok(sitemap.includes(new URL(author.href, site).href));
  assert.deepEqual(links(profile, ".profile .social a"), accounts);
  assert.deepEqual(links(home, "footer .social a"), accounts);
  for (const html of [home, profile]) {
    let schema = "";
    new HTMLRewriter()
      .on('script[type="application/ld+json"]', {
        text(chunk) {
          schema += chunk.text;
        },
      })
      .transform(html);
    const person = JSON.parse(schema).author;
    assert.equal(person.name, owner.name);
    assert.deepEqual(person.sameAs, accounts);
  }
  assert.equal(elements(profile, ".profile img").length, 1);
  assert.equal(elements(home, "main img").length, elements(home, "main a.card").length);
});
