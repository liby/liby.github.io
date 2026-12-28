import { getCollection } from "astro:content";

export async function profiles() {
  const authors = (await getCollection("authors")).map(({ id, data }) => ({
    ...data,
    id,
    social: data.social.map(({ url }) => url),
  }));
  const owner = authors.find((author) => author.featured);
  if (!owner) throw new Error("Missing featured author");
  return { authors, owner };
}

export type Author = Awaited<ReturnType<typeof profiles>>["owner"];

// The archive and the published feed use opposite tie breaks for posts from the same day.
export async function articles(order: "archive" | "rss" = "archive") {
  const posts = await getCollection("posts");
  return posts.sort(
    (a, b) =>
      b.data.date.getTime() - a.data.date.getTime() ||
      (order === "archive" ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id)),
  );
}
