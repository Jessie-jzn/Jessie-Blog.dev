import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { articleMetaDescription } from "../../lib/seo/metaDescription.ts";

test("keeps an adequate editorial summary", () => {
  const summary = "Read Jessie’s technical notes on AI development, Next.js, Notion, Python, and TypeScript, with tutorials, deployment tips, and lessons from real projects.";
  assert.equal(articleMetaDescription(summary, ["Unused paragraph."]), summary);
});

test("uses real article text to extend a short summary without repeating it", () => {
  const summary = "A guide to setting up a local blog.";
  const intro = "Configure a Notion integration, find the database ID, set up environment variables, and connect it to Next.js. The guide explains how to validate your data and publish the site.";
  const description = articleMetaDescription(summary, [summary, intro]);
  assert.equal(description?.split(summary).length, 2);
  assert.match(description ?? "", /Notion integration/);
  assert.ok(description && description.length >= 150 && description.length <= 160);
});

test("does not add filler for an article with very little content", () => {
  assert.equal(articleMetaDescription("  A short\n summary.  ", []), "A short summary.");
  assert.equal(articleMetaDescription(undefined, []), undefined);
});

test("the visible article summary reaches the description and social meta tags", () => {
  const source = readFileSync("components/SEO.tsx", "utf8");
  assert.match(source, /<CommonSEO\s+title=\{title\}\s+description=\{description\}\s+ogType="article"/);
});

test("editorial descriptions are distinct and within the audit target", () => {
  const descriptions = Object.values<string>(
    JSON.parse(readFileSync("lib/seo/articleDescriptions.json", "utf8")),
  );
  assert.equal(descriptions.length, new Set(descriptions).size);
  for (const description of descriptions) {
    assert.ok(Array.from(description).length >= 150 && Array.from(description).length <= 160, description);
  }
  for (const locale of ["en", "zh"]) {
    const common = JSON.parse(readFileSync(`public/locales/${locale}/common.json`, "utf8"));
    const home = JSON.parse(readFileSync(`public/locales/${locale}/home.json`, "utf8"));
    for (const key of ["articles", "technical", "travel", "projects", "about"]) {
      const description = common.seo[`${key}Description`];
      assert.ok(description.length >= 150 && description.length <= 160, `${locale} ${key} has ${description.length} characters`);
    }
    assert.ok(home.landing.seoDescription.length >= 150 && home.landing.seoDescription.length <= 160, locale);
  }
});
