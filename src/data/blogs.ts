import type { BlogPost } from '../types';

/**
 * Blog posts are fetched from the backend API.
 * Previously sample posts served as demonstration content;
 * they are now managed by admin through the platform settings UI.
 */
export const BLOG_POSTS: BlogPost[] = [];

/**
 * Gets a blog post by slug from the backend.
 * Returns undefined when not found (show empty state).
 */
export function getBlogBySlug(slug: string): BlogPost | undefined {
  // TODO: Implement API call when backend endpoint is available
  // const res = await fetch(`/api/blogs/${slug}`);
  // const data = await res.json();
  // return data;
  return undefined;
}

/**
 * Fetches all blog posts from the backend.
 */
export async function loadBlogsFromApi(): Promise<BlogPost[]> {
  // TODO: Implement API call
  // const res = await fetch('/api/blogs', { credentials: 'include' });
  // const data = await res.json();
  // return data;
  return [];
}