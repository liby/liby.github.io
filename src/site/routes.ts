import type { CollectionEntry } from "astro:content";
import { articles, profiles, type Author } from "../content/posts";
import { pageSize } from "./brand.mjs";

type Post = CollectionEntry<"posts">;

export const permalink = (post: Post) => "/" + post.id;
export const profilePath = (author: Author) => "/authors/" + author.id;

export function summary(post: Post) {
  const { title, excerpt, hero, date } = post.data;
  const minutes = Math.max(1, Math.round((post.body?.trim().split(/\s+/).length ?? 0) / 265));
  return { href: permalink(post), title, excerpt, hero, date, minutes };
}

export type Summary = ReturnType<typeof summary>;

export async function archives(posts: Post[]) {
  const { authors, owner } = await profiles();
  return [undefined, ...authors].flatMap((author) => {
    const entries = author ? posts.filter((post) => post.data.author === author.name) : posts;
    const base = author ? profilePath(author) : "";
    const pages = Math.ceil(entries.length / pageSize) || (author === owner ? 1 : 0);
    const urls = Array.from({ length: pages }, (_, i) =>
      i === 0 ? base || "/" : base + "/page/" + (i + 1),
    );
    return urls.map((path, i) => ({
      path,
      props: {
        author,
        owner,
        page: i + 1,
        urls,
        posts: entries.slice(i * pageSize, (i + 1) * pageSize),
      },
    }));
  });
}

export async function articlePages() {
  const posts = await articles();
  const { authors, owner } = await profiles();
  return posts.map((post, i) => {
    const author = authors.find((a) => a.name === post.data.author);
    if (!author) throw new Error("Unknown author for " + post.id);
    const more = [...posts.slice(i + 1), ...posts.slice(0, i)]
      .filter((other) => other.data.author === author.name)
      .slice(0, 2)
      .map(summary);
    return { params: { slug: post.id }, props: { author, owner, post, info: summary(post), more } };
  });
}
