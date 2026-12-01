export const ARTICLE_TITLE_ID = "article-title";

const INDEX_PAGES = new Set(["/", "/garden"]);

export function isIndexPage(pathname: string) {
  return INDEX_PAGES.has(pathname);
}

export function opensInDrawer(href: string) {
  return href.startsWith("/") && !isIndexPage(href);
}
