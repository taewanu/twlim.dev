import type { ComponentProps } from "react";

import { ArticleBody } from "./ArticleBody";

export function Article(props: ComponentProps<typeof ArticleBody>) {
  return <ArticleBody {...props} />;
}
