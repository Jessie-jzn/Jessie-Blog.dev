import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync("styles/globals.css", "utf8");
const tailwindConfig = readFileSync("tailwind.config.ts", "utf8");
const baseLayout = readFileSync("components/layouts/BaseLayout.tsx", "utf8");
const homeLayout = readFileSync("components/layouts/HomeLayout.tsx", "utf8");
const postListLayout = readFileSync(
  "components/layouts/PostListLayout.tsx",
  "utf8",
);
const travelListLayout = readFileSync(
  "components/layouts/TravelListLayout.tsx",
  "utf8",
);
const navbar = readFileSync("components/Navbar.tsx", "utf8");
const navMobile = readFileSync("components/NavMobile.tsx", "utf8");
const footer = readFileSync("components/Footer.tsx", "utf8");
const homePage = readFileSync("pages/index.tsx", "utf8");
const projectsPage = readFileSync("pages/projects/index.tsx", "utf8");
const technicalHub = readFileSync("pages/technical/index.tsx", "utf8");
const articleIndex = readFileSync("pages/post/index.tsx", "utf8");
const listLayoutWithTags = readFileSync(
  "components/layouts/ListLayoutWithTags.tsx",
  "utf8",
);
const resumeTool = readFileSync("pages/tools/resume/index.tsx", "utf8");
const notFoundPage = readFileSync("pages/404.tsx", "utf8");
const newsletterSubscribe = readFileSync(
  "components/NewsletterSubscribe.tsx",
  "utf8",
);
const postDetailLayout = readFileSync(
  "components/layouts/PostDetailLayout.tsx",
  "utf8",
);
const notionPage = readFileSync("components/Notion/NotionPage.tsx", "utf8");
const articleAsidePath = "components/Notion/ArticleAside.tsx";
const articleAside = existsSync(articleAsidePath)
  ? readFileSync(articleAsidePath, "utf8")
  : "";
const notionPageAside = readFileSync(
  "components/Notion/NotionPageAside.tsx",
  "utf8",
);
const sidebar = readFileSync("components/Sidebar.tsx", "utf8");
const notionPageHeader = readFileSync(
  "components/Notion/NotionPageHeader.tsx",
  "utf8",
);
const notionCss = readFileSync("styles/notion.css", "utf8");
const markdownTui = readFileSync("styles/markdown-tui.css", "utf8");
const markdownStyles = [
  readFileSync("styles/markdown.css", "utf8"),
  markdownTui,
  readFileSync("styles/markdown-github.css", "utf8"),
];
const englishCommon = JSON.parse(
  readFileSync("public/locales/en/common.json", "utf8"),
);
const chineseCommon = JSON.parse(
  readFileSync("public/locales/zh/common.json", "utf8"),
);

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const ruleBody = (source: string, selector: string) => {
  const match = source.match(
    new RegExp(`${escapeRegExp(selector)}\\s*\\{([\\s\\S]*?)\\}`),
  );

  assert.ok(match, `Expected a ${selector} rule`);
  return match[1];
};

const ruleBodyContaining = (source: string, selector: string, content: string) => {
  const matches = source.matchAll(
    new RegExp(`${escapeRegExp(selector)}\\s*\\{([\\s\\S]*?)\\}`, "g"),
  );
  const body = Array.from(matches, (match) => match[1]).find((rule) =>
    rule.includes(content),
  );

  assert.ok(body, `Expected a ${selector} rule containing ${content}`);
  return body;
};

const mediaBody = (minWidth: string) => {
  const match = css.match(
    new RegExp(
      `@media\\s*\\(\\s*min-width\\s*:\\s*${escapeRegExp(minWidth)}\\s*\\)\\s*\\{((?:[^{}]|\\{[^{}]*\\})*)\\}`,
    ),
  );

  assert.ok(match, `Expected a min-width ${minWidth} media query`);
  return match[1];
};

const assertDeclaration = (body: string, property: string, value: string) => {
  assert.match(
    body,
    new RegExp(`${escapeRegExp(property)}\\s*:\\s*${escapeRegExp(value)}\\s*;`, "i"),
  );
};

test("global UI tokens use the editorial palette in their light and dark scopes", () => {
  const lightTokens = {
    "--ui-canvas": "#ffffff",
    "--ui-surface": "#ffffff",
    "--ui-surface-muted": "#f7f7f5",
    "--ui-ink": "#171717",
    "--ui-ink-muted": "#6b6b67",
    "--ui-line": "rgba(23, 23, 23, 0.09)",
    "--ui-accent": "#62bfad",
    "--ui-accent-soft": "#eaf6f3",
    "--ui-accent-strong": "#347f72",
  };
  const darkTokens = {
    "--ui-canvas": "#111210",
    "--ui-surface": "#181a18",
    "--ui-surface-muted": "#1d201e",
    "--ui-ink": "#f5f5f2",
    "--ui-ink-muted": "#a4a7a2",
    "--ui-line": "rgba(255, 255, 255, 0.1)",
    "--ui-accent-soft": "rgba(98, 191, 173, 0.14)",
    "--ui-accent-strong": "#82d2c3",
  };

  const root = ruleBodyContaining(css, ":root", "--notion-max-width");
  const dark = ruleBody(css, ".dark");

  for (const [token, value] of Object.entries(lightTokens)) {
    assertDeclaration(root, token, value);
  }

  for (const [token, value] of Object.entries(darkTokens)) {
    assertDeclaration(dark, token, value);
  }
});

test("shared editorial utilities preserve layout, borders, and focus contracts", () => {
  assertDeclaration(ruleBody(css, ".site-container"), "max-width", "72rem");
  assertDeclaration(ruleBody(css, ".site-container"), "padding-inline", "1rem");
  assertDeclaration(ruleBody(css, ".site-section"), "padding-block", "4rem");

  assertDeclaration(ruleBody(mediaBody("640px"), ".site-container"), "padding-inline", "1.5rem");
  assertDeclaration(ruleBody(mediaBody("768px"), ".site-section"), "padding-block", "6rem");
  assertDeclaration(ruleBody(mediaBody("1024px"), ".site-container"), "padding-inline", "2rem");

  for (const utility of [".editorial-surface", ".editorial-card"]) {
    assertDeclaration(ruleBody(css, utility), "border", "1px solid var(--ui-line)");
  }

  assert.match(
    css,
    /\.editorial-tag\s*,\s*\.editorial-filter\s*\{[^}]*border\s*:\s*1px\s+solid\s+var\(--ui-line\)\s*;/,
  );
  assertDeclaration(
    ruleBody(css, ".editorial-focus:focus-visible"),
    "outline",
    "2px solid var(--ui-accent)",
  );
});

test("Tailwind semantic colors reference the global UI tokens", () => {
  const colorMappings = {
    canvas: "--ui-canvas",
    surface: "--ui-surface",
    muted: "--ui-surface-muted",
    ink: "--ui-ink",
    subtle: "--ui-ink-muted",
    line: "--ui-line",
    primary: "--ui-accent",
    primarySoft: "--ui-accent-soft",
    primaryStrong: "--ui-accent-strong",
  };

  for (const [color, token] of Object.entries(colorMappings)) {
    assert.match(
      tailwindConfig,
      new RegExp(`${color}\\s*:\\s*["']var\\(${escapeRegExp(token)}\\)["']`),
    );
  }
});

test("shared layouts use the semantic canvas and container", () => {
  assert.match(baseLayout, /bg-canvas/);
  assert.match(postListLayout, /site-container/);
  assert.match(navbar, /site-container/);
  assert.match(footer, /bg-muted/);
});

test("shared shell controls preserve hero overlay props and use line borders", () => {
  assert.match(navbar, /isFull\?: boolean/);
  assert.match(navbar, /currentTheme\?: "light" \| "dark"/);
  assert.match(navbar, /const showSolidBg = !isFull \|\| scrolled/);
  assert.match(navbar, /currentTheme === "dark"/);
  assert.match(
    navbar,
    /const controlSurface = btnColor \?\? \(!showSolidBg \? overlayControlSurface : undefined\);/,
  );
  assert.match(homeLayout, /<Navbar \/>/);
  assert.match(travelListLayout, /<Navbar isFull=\{false\} \/>/);
  assert.match(
    navbar,
    /showSolidBg \? "border-line bg-surface\/90 backdrop-blur-xl" : "border-transparent bg-transparent backdrop-blur-sm"/,
  );
  assert.doesNotMatch(
    navbar,
    /w-full border-b border-line transition-colors/,
  );
});

test("home clears the unchanged Navbar without nested main landmarks", () => {
  assert.doesNotMatch(homeLayout, /<main\b/);
  assert.match(homeLayout, /pt-14 sm:pt-16/);
  assert.doesNotMatch(homePage, /<main\b/);
  assert.doesNotMatch(projectsPage, /<main\b/);
});

test("closed mobile navigation is hidden from keyboard and assistive technology", () => {
  assert.match(navMobile, /aria-expanded=\{navShow\}/);
  assert.match(navMobile, /aria-controls=\{mobileMenuId\}/);
  assert.match(navMobile, /id=\{mobileMenuId\}/);
  assert.match(navMobile, /<dialog\s/);
  assert.match(navMobile, /\.showModal\(\)/);
  assert.match(navMobile, /onClose=\{/);
  assert.match(navMobile, /overflow-y-auto/);
});

test("the app reports loading and failed page transitions", () => {
  const app = readFileSync("pages/_app.tsx", "utf8");
  const feedbackPath = "components/RouteFeedback.tsx";
  assert.match(app, /<RouteFeedback\s*\/>/);
  const feedback = readFileSync(feedbackPath, "utf8");
  for (const event of ["routeChangeStart", "routeChangeComplete", "routeChangeError"]) {
    assert.match(feedback, new RegExp(`events.on\\(["']${event}`));
    assert.match(feedback, new RegExp(`events.off\\(["']${event}`));
  }
  assert.match(feedback, /role="status"/);
  assert.match(feedback, /cancelled/);
});

test("newsletter shows pending feedback before awaiting the request", () => {
  assert.match(newsletterSubscribe, /setIsSubmitting\(true\)[\s\S]*await subscribeToNewsletter/);
  assert.match(newsletterSubscribe, /finally \{[\s\S]*setIsSubmitting\(false\)/);
  assert.match(newsletterSubscribe, /aria-busy=\{isSubmitting\}/);
  assert.match(newsletterSubscribe, /role="status"/);
});

test("primary hubs no longer use the legacy warm canvas or raw mint hex", () => {
  for (const file of [
    "pages/index.tsx",
    "pages/whv/index.tsx",
    "pages/travel/index.tsx",
    "pages/life/index.tsx",
    "pages/technical/index.tsx",
  ]) {
    const source = readFileSync(file, "utf8");
    assert.doesNotMatch(source, /bg-canvas\/50|#4a9e8f|#62BFAD/);
  }
});

test("technical sidebar clears the shared navigation and sticky filter", () => {
  assert.match(
    technicalHub,
    /sticky top-14[^"]*py-3[^"]*sm:top-16/,
  );
  assert.match(technicalHub, /<div className="sticky top-36">/);
});

test("secondary routes use the shared container and semantic surfaces", () => {
  for (const source of [listLayoutWithTags, resumeTool, notFoundPage]) {
    assert.match(source, /site-container/);
    assert.match(source, /(?:bg-canvas|bg-surface|bg-muted|text-ink|text-subtle)/);
    assert.doesNotMatch(source, /\bshadow-(?:md|lg)\b/);
  }
});

test("Article index reads the Notion database as a list instead of rendering it as a page", () => {
  assert.match(articleIndex, /getDataBaseList/);
  assert.match(articleIndex, /ListLayoutWithTags/);
  assert.doesNotMatch(articleIndex, /getPage\s*\(/);
  assert.doesNotMatch(articleIndex, /<NotionPage/);
});

test("secondary controls use bilingual copy and preserve the original resume UI", () => {
  for (const locale of [englishCommon, chineseCommon]) {
    assert.equal(typeof locale.articleList.all, "string");
    assert.equal(typeof locale.articleList.search, "string");
    assert.equal(typeof locale.articleList.browseByTag, "string");
    assert.equal(typeof locale.articleList.viewTag, "string");
    assert.equal(typeof locale.articleList.count, "string");
    assert.equal(typeof locale.articleList.empty, "string");
    assert.equal(typeof locale.emailAddress, "string");
  }

  assert.match(listLayoutWithTags, /useTranslation\("common"\)/);
  assert.doesNotMatch(
    listLayoutWithTags,
    /All Articles|Search articles|Browse articles by tag|View articles tagged|No articles found/,
  );
  assert.doesNotMatch(resumeTool, /resume-job-title|onClick=\{handleGenerate\}/);
});

test("final editorial cleanup uses Article terminology", () => {
  assert.equal(englishCommon.post, "Articles");
  assert.equal(englishCommon.lastPost, "Latest Articles");
  assert.equal(chineseCommon.post, "文章");
  assert.equal(chineseCommon.lastPost, "最近更新");
});

test("newsletter email field has a localized accessible name", () => {
  assert.match(newsletterSubscribe, /<label[^>]*htmlFor=\{emailInputId\}/);
  assert.match(newsletterSubscribe, /id=\{emailInputId\}/);
  assert.match(newsletterSubscribe, /name="email"/);
  assert.match(newsletterSubscribe, /t\("emailAddress"\)/);
});

test("new Article navigation localizes its accessible label", () => {
  assert.equal(englishCommon.articleControls.breadcrumb, "Breadcrumb");
  assert.equal(chineseCommon.articleControls.breadcrumb, "面包屑导航");

  assert.match(notionPageHeader, /aria-label=\{t\("articleControls\.breadcrumb"\)\}/);
});

test("Life Articles keep a category breadcrumb without joining primary navigation", () => {
  assert.doesNotMatch(
    readFileSync("site.config.ts", "utf8"),
    /title:\s*["']nav\.life["']/,
  );
  assert.match(notionPageHeader, /life:\s*\{/);
  assert.match(notionPageHeader, /href:\s*["']\/life["']/);
  assert.match(notionPageHeader, /title:\s*["']nav\.life["']/);
});

test("Article detail preserves the original wide Notion reading layout", () => {
  const notionContent = ruleBodyContaining(notionCss, ".notion", "@apply");

  assert.match(
    postDetailLayout,
    /container mx-auto px-8 pt-20 xs:pt-14 prose dark:prose-invert max-w-none/,
  );
  assert.match(notionContent, /@apply\s+w-full\s+mx-auto/);
  assert.doesNotMatch(notionContent, /max-w-7xl|max-width/);
  assert.doesNotMatch(postDetailLayout, /max-w-\[46rem\]/);
  assert.doesNotMatch(notionCss, /--notion-max-width:\s*46rem/);
  assert.doesNotMatch(
    notionCss,
    /\.notion-custom-container \.notion-title\s*\{/,
  );
});

test("Markdown article styles stay scoped and use semantic content colors", () => {
  for (const source of markdownStyles) {
    assert.match(source, /\.markdown-body/);
    assert.match(source, /var\(--ui-ink\)/);
    assert.match(source, /var\(--ui-line\)/);
    assert.match(source, /var\(--ui-surface-muted\)/);
    assert.match(source, /border-radius:\s*1rem/);
  }
});

test("Article related content sits directly below the author profile in the Notion aside", () => {
  assert.equal(existsSync(articleAsidePath), true);
  assert.match(
    notionPage,
    /pageAside=\{<ArticleAside relatedPosts=\{relatedPosts\} \/>\}/,
  );
  assert.doesNotMatch(notionPage, /<AdSense \/>[\s\S]*<NotionPageAside/);
  assert.match(articleAside, /<Sidebar flat \/>[\s\S]*<NotionPageAside relatedPosts=\{relatedPosts\} \/>/);
  assert.match(notionPageAside, /<ol\b[\s\S]*<li\b[\s\S]*href=\{canonicalArticlePath\(post\)\}/);
});

test("Article aside uses one shared surface instead of nested profile and related cards", () => {
  assert.match(articleAside, /editorial-surface[\s\S]*divide-y/);
  assert.match(articleAside, /<Sidebar flat \/>/);
  assert.match(sidebar, /flat \? undefined : 'editorial-surface rounded-2xl'/);
  assert.doesNotMatch(newsletterSubscribe, /editorial-surface/);
  assert.doesNotMatch(notionPageAside, /editorial-surface/);
});

test("Article support code remains readable in dark mode", () => {
  assert.match(
    markdownTui,
    /\.tuiCssForEditor \.markdown-body pre > code/,
  );
  assert.match(markdownTui, /background:\s*transparent/);
  assert.match(markdownTui, /color:\s*inherit/);
});
