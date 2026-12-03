import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import test from "node:test";

import SiteConfig from "../../site.config.ts";

const require = createRequire(import.meta.url);
const nextConfig = require("../../next.config.js");

test("uses the deployed www origin without a canonical redirect", () => {
  assert.equal(SiteConfig.siteUrl, "https://www.jessieonroad.com");
  assert.equal(
    SiteConfig.imageProxyUrl,
    "https://www.jessieonroad.com/api/image-proxy/"
  );
});

test("keeps Next image optimization enabled", () => {
  assert.notEqual(nextConfig.images?.unoptimized, true);
});

const source = (path: string) => readFileSync(path, "utf8");

test("only the resume route loads the vendor editor styles", () => {
  assert.doesNotMatch(source("pages/_app.tsx"), /react-markdown-editor-lite/);
  assert.match(source("pages/tools/resume/index.tsx"), /react-markdown-editor-lite\/lib\/index.css/);
});

test("resume export uses only the on-demand print library", () => {
  const resume = source("pages/tools/resume/index.tsx");
  assert.doesNotMatch(resume, /react-to-pdf/);
  assert.match(resume, /import\("print-js"\)/);
});

test("home motion does not load a motion runtime or request the blink image in SSR", () => {
  for (const path of ["home/HomeHero", "home/HeroPortrait", "home/TypewriterText", "BackToTop"]) {
    assert.doesNotMatch(source(`components/${path}.tsx`), /framer-motion/);
  }
  assert.match(source("components/home/HeroPortrait.tsx"), /\{active && portraitLoaded && \(/);
});
