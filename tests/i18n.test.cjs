const { test } = require("node:test");
const assert = require("node:assert/strict");
const { existsSync, readFileSync } = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      resolveJsonModule: true,
      esModuleInterop: true,
    },
    fileName: filename,
  });
  module._compile(outputText, filename);
};
const fromApp = (file) => require(path.join("..", "app", file));
const { localeFromPath, localizePath, stripLocale, counterpartPath } =
  fromApp("lib/i18n.ts");
const { nextChapter, chapterBackLink, navLinks } = fromApp("lib/navigation.ts");
const { PROJECTS } = fromApp("data/projects.ts");
const { LIKE_CATEGORIES } = fromApp("data/likes.ts");
const { LINKS } = fromApp("data/links.ts");
const { EXPERIENCE } = fromApp("data/experience.ts");
const { localizeProject, likeCategoriesFor, experienceKey, linksFor } = fromApp(
  "lib/localizedData.ts"
);
const { EXPERIENCE_EN } = fromApp("data/en/misc.ts");
const { getAllPosts, getPostBySlug } = fromApp("lib/posts.ts");

test("paths map between the Chinese and English site", () => {
  assert.equal(localizePath("/", "en"), "/en");
  assert.equal(localizePath("/about", "en"), "/en/about");
  assert.equal(localizePath("/resume", "en"), "/resume/en");
  assert.equal(
    localizePath("/likes/anime?like=2#x", "en"),
    "/en/likes/anime?like=2#x"
  );
  assert.equal(localizePath("/en/projects?q=a", "zh"), "/projects?q=a");
  assert.equal(localizePath("/en", "en"), "/en");
  assert.equal(
    localizePath("https://example.com", "en"),
    "https://example.com"
  );
  assert.equal(stripLocale("/resume/en"), "/resume");
  assert.equal(stripLocale("/en"), "/");
  assert.equal(localeFromPath("/en/writing/x"), "en");
  assert.equal(localeFromPath("/resume/en"), "en");
  assert.equal(localeFromPath("/entries"), "zh");
  assert.equal(counterpartPath("/projects/itouoj"), "/en/projects/itouoj");
  assert.equal(counterpartPath("/en/projects/itouoj"), "/projects/itouoj");
  assert.equal(counterpartPath("/resume/en"), "/resume");
  assert.equal(counterpartPath(counterpartPath("/")), "/");
});

test("navigation follows the current language", () => {
  assert.deepEqual(navLinks("en")[0], {
    label: "About",
    href: "/en/about",
    canonical: "/about",
  });
  assert.equal(nextChapter("/en/projects/itouoj").href, "/en/writing");
  assert.equal(nextChapter("/en/projects").label, "Writing");
  assert.equal(chapterBackLink("/en/likes/anime").href, "/en/likes");
  assert.equal(chapterBackLink("/en/about").href, "/en");
});

test("every project, favorite, link and experience has English text", () => {
  for (const project of PROJECTS) {
    const english = localizeProject(project, "en");
    assert.notEqual(english.desc, project.desc, `project ${project.slug}`);
    assert.ok(!/[㐀-鿿]/.test(english.desc), `project desc ${project.slug}`);
    if (project.content)
      assert.notEqual(
        english.content,
        project.content,
        `story ${project.slug}`
      );
    assert.equal(
      english.screenshots?.length ?? 0,
      project.screenshots?.length ?? 0
    );
  }
  const likes = likeCategoriesFor("en");
  assert.equal(likes.length, LIKE_CATEGORIES.length);
  for (const [i, category] of likes.entries()) {
    const original = LIKE_CATEGORIES[i];
    assert.ok(!/[㐀-鿿]/.test(category.label), category.key);
    assert.equal(category.items.length, original.items.length);
    for (const item of category.items) {
      for (const field of [item.title, item.sub ?? ""])
        assert.ok(!/[㐀-鿿぀-ヿ]/.test(field), `${category.key}: ${field}`);
    }
    category.items.forEach((item, index) => {
      assert.equal(
        item.tags?.length ?? 0,
        original.items[index].tags?.length ?? 0
      );
      if (original.items[index].note)
        assert.ok(
          !/[㐀-鿿]/.test(item.note ?? ""),
          `${category.key}:${original.items[index].title}`
        );
    });
  }
  for (const link of linksFor("en"))
    if (link.desc) assert.ok(!/[㐀-鿿]/.test(link.desc), link.href);
  for (const item of EXPERIENCE) {
    const copy = EXPERIENCE_EN[experienceKey(item)];
    assert.ok(copy, `experience ${experienceKey(item)}`);
    assert.ok(!/[㐀-鿿]/.test(copy.title), copy.title);
  }
  assert.ok(LINKS.length > 0);
});

test("English articles inherit metadata and keep the Markdown structure", () => {
  for (const post of getAllPosts(true)) {
    const english = getPostBySlug(post.slug, "en");
    const file = path.join(
      __dirname,
      "..",
      "content",
      "blog",
      "en",
      `${post.slug}.md`
    );
    assert.equal(english.untranslated, !existsSync(file), post.slug);
    assert.equal(english.path, `/en/writing/${post.slug}`);
    assert.equal(english.dateISO, post.dateISO);
    assert.equal(english.unlisted, post.unlisted);
    if (english.untranslated) continue;
    assert.ok(!/[㐀-鿿]/.test(english.title), `${post.slug} title`);
    assert.equal(english.tags.length, post.tags.length, `${post.slug} tags`);
    assert.equal(english.categories.length, post.categories.length);
    const count = (text, pattern) => (text.match(pattern) ?? []).length;
    for (const pattern of [/^#{1,6} /gm, /^```/gm, /!\[[^\]]*\]\(/g])
      assert.equal(
        count(english.content, pattern),
        count(post.content, pattern),
        `${post.slug} ${pattern}`
      );
  }
});
