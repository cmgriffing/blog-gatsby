import { getCollection } from "astro:content"

export async function getPosts() {
  const posts = await getCollection("blog")
  return posts.sort((a, b) => b.data.date.localeCompare(a.data.date))
}
