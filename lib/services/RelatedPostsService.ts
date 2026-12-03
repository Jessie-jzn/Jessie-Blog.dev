/**
 * 相关文章：直接从调用方传入的 allPages 中按标签匹配，不再重复调用 getDataBaseList。
 */
import type * as Types from "../type.ts";

export type RelatedPost = Pick<Types.Post, "id" | "title" | "category" | "slug">;

export function getRelatedPosts(
  postId: string,
  allPages: Types.Post[],
): RelatedPost[] {
  if (!allPages?.length) {
    return [];
  }

  const normalizedId = postId.replace(/-/g, "");
  const currentPost = allPages.find(
    (p) => p.id.replace(/-/g, "") === normalizedId
  );

  if (!currentPost?.tags?.length) {
    return [];
  }

  const firstTag = currentPost.tags[0];

  const related = allPages.filter(
    (post) =>
      post.id.replace(/-/g, "") !== normalizedId &&
      Boolean(post.tags?.some((tag: string) => tag === firstTag))
  );

  return related.slice(0, 10).map(
    (post) => ({
      id: post.id,
      title: post.title,
      category: post.category ?? "",
      slug: post.slug ?? "",
    })
  );
}
