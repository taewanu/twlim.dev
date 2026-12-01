import { expect, test } from "vite-plus/test";

import { createDrawer } from "./drawer";

function setup(start: string, behind: string | null = null) {
  const calls: string[] = [];
  const drawer = createDrawer(start, {
    push: (href) => calls.push(`push ${href}`),
    replace: (href) => calls.push(`replace ${href}`),
    back: () => calls.push("back"),
    isBehind: (pathname) => pathname === behind,
  });
  return { drawer, calls };
}

function row(href: string, title: string) {
  return { href, title };
}

test("a link to an article opens the drawer and records it as last read", () => {
  const { drawer } = setup("/");
  drawer.urlChanged("/devtools");
  expect(drawer.get()).toMatchObject({ phase: "open", lastArticle: "/devtools" });
});

test("closing slides out before navigating, then closes when the index arrives", () => {
  const { drawer, calls } = setup("/", "/");
  drawer.urlChanged("/devtools");
  drawer.requestClose();
  expect(drawer.get().phase).toBe("closing");
  expect(calls).toEqual([]);
  drawer.slidOut();
  expect(calls).toEqual(["back"]);
  expect(drawer.get().phase).toBe("closing");
  drawer.urlChanged("/");
  expect(drawer.get()).toMatchObject({ phase: "closed", lastArticle: "/devtools" });
});

test("closing pushes the index when it is not the entry behind", () => {
  const { drawer, calls } = setup("/devtools");
  drawer.requestClose();
  drawer.slidOut();
  expect(calls).toEqual(["push /"]);
});

test("the browser leaving an open article closes the drawer at once", () => {
  const { drawer, calls } = setup("/", "/");
  drawer.urlChanged("/devtools");
  drawer.urlChanged("/");
  expect(drawer.get().phase).toBe("closed");
  expect(calls).toEqual([]);
});

test("a swipe loads its article as it starts and drops the preview once the article arrives", () => {
  const { drawer, calls } = setup("/");
  drawer.startOpening(row("/sounds-abroad", "Sounds Abroad"));
  expect(drawer.get()).toMatchObject({
    phase: "opening",
    preview: { href: "/sounds-abroad", title: "Sounds Abroad" },
  });
  expect(calls).toEqual(["push /sounds-abroad"]);
  drawer.release(false, true);
  expect(drawer.get().preview).not.toBeNull();
  drawer.urlChanged("/sounds-abroad");
  expect(drawer.get()).toMatchObject({
    phase: "open",
    preview: null,
    lastArticle: "/sounds-abroad",
  });
});

test("a cancelled swipe returns to the index and keeps the last article", () => {
  const { drawer, calls } = setup("/", "/");
  drawer.urlChanged("/devtools");
  drawer.urlChanged("/");
  drawer.startOpening(row("/sounds-abroad", "Sounds Abroad"));
  drawer.urlChanged("/sounds-abroad");
  drawer.release(false, false);
  expect(drawer.get().phase).toBe("closing");
  drawer.slidOut();
  expect(calls).toEqual(["push /sounds-abroad", "back"]);
  drawer.urlChanged("/");
  expect(drawer.get()).toMatchObject({ phase: "closed", lastArticle: "/devtools", preview: null });
});

test("a swipe cancelled before its article arrives replaces the pending navigation", () => {
  const { drawer, calls } = setup("/");
  drawer.startOpening(row("/sounds-abroad", "Sounds Abroad"));
  drawer.release(false, false);
  drawer.slidOut();
  expect(calls).toEqual(["push /sounds-abroad", "replace /"]);
  expect(drawer.get().phase).toBe("closed");
});

test("an empty-space swipe reopens the last article without navigating when it is already shown", () => {
  const { drawer, calls } = setup("/devtools");
  drawer.requestClose();
  drawer.startOpening(null);
  expect(drawer.get()).toMatchObject({ phase: "opening", target: "/devtools", preview: null });
  expect(calls).toEqual([]);
});

test("a later article never shows an earlier swipe's preview", () => {
  const { drawer } = setup("/", "/");
  drawer.startOpening(row("/sounds-abroad", "Sounds Abroad"));
  drawer.urlChanged("/sounds-abroad");
  drawer.release(false, true);
  drawer.requestClose();
  drawer.slidOut();
  drawer.urlChanged("/");
  drawer.urlChanged("/devtools");
  expect(drawer.get()).toMatchObject({ phase: "open", preview: null });
});

test("opening another article while the panel leaves opens it", () => {
  const { drawer } = setup("/", "/");
  drawer.urlChanged("/devtools");
  drawer.requestClose();
  drawer.slidOut();
  drawer.urlChanged("/sounds-abroad");
  expect(drawer.get()).toMatchObject({ phase: "open", lastArticle: "/sounds-abroad" });
});

test("a cancelled swipe's article arriving late does not reopen the drawer", () => {
  const { drawer, calls } = setup("/", "/");
  drawer.startOpening(row("/sounds-abroad", "Sounds Abroad"));
  drawer.release(false, false);
  drawer.urlChanged("/sounds-abroad");
  expect(drawer.get().phase).toBe("closing");
  drawer.slidOut();
  expect(calls).toEqual(["push /sounds-abroad", "back"]);
  drawer.urlChanged("/");
  expect(drawer.get()).toMatchObject({ phase: "closed", lastArticle: null });
});
