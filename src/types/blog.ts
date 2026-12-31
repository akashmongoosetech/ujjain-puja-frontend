export type BlogStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED';
export type BlogCommentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface BlogSection {
  id?: string;
  heading: string;
  content: string;
  imageUrl?: string;
  imageAltText?: string;
}

export interface BlogSeoSettings {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImageUrl: string;
  keywords: string[];
}

export interface ResolvedBlogSeo {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImageUrl: string;
  keywords: string[];
}

export interface BlogCommentCounts {
  total: number;
  pending: number;
  approved: number;
}

export interface ManagedBlog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  sections: BlogSection[];
  featuredImage: string;
  featuredImageAltText: string;
  tags: string[];
  category: string;
  author: string;
  isFeatured: boolean;
  status: BlogStatus;
  seo: BlogSeoSettings;
  resolvedSeo?: ResolvedBlogSeo;
  readTime?: string;
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  commentCounts?: BlogCommentCounts;
}

export interface BlogPayload {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  sections: BlogSection[];
  featuredImage: string;
  featuredImageAltText: string;
  tags: string[];
  category: string;
  author: string;
  isFeatured: boolean;
  status: BlogStatus;
  seo: BlogSeoSettings;
}

export interface PublicBlogComment {
  id: string;
  blogId: string;
  commenterName: string;
  commenterAvatar?: string;
  comment: string;
  createdAt: string;
}

export interface AdminBlogComment {
  id: string;
  blogId: string;
  blogTitle: string;
  blogSlug: string;
  userId: string;
  commenterName: string;
  commenterEmail: string;
  commenterUsername: string;
  commenterAvatar?: string;
  comment: string;
  status: BlogCommentStatus;
  approvedAt: string | null;
  approvedBy: { id: string; fullName: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlogCommentStatusCounts {
  PENDING: number;
  APPROVED: number;
  REJECTED: number;
  TOTAL: number;
}

export interface BlogDashboardStats {
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
  unpublishedBlogs: number;
  featuredBlogs: number;
  totalComments: number;
  pendingComments: number;
  approvedComments: number;
  rejectedComments: number;
}

export interface BlogPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  availableTags?: string[];
}
