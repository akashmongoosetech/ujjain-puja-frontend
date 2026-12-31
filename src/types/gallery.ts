export type GalleryMediaType = 'IMAGE' | 'VIDEO';
export type GalleryVideoProvider = 'YOUTUBE' | 'VIMEO' | 'DIRECT' | null;

export interface GalleryCategoryRef {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface GalleryCategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  displayOrder: number;
  itemCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface GalleryCategoryPayload {
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  displayOrder: number;
}

export interface GalleryItemRecord {
  id: string;
  mediaType: GalleryMediaType;
  title: string;
  url: string;
  description: string;
  altText: string;
  thumbnailUrl: string;
  videoProvider: GalleryVideoProvider;
  embedUrl: string;
  category: GalleryCategoryRef;
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItemPayload {
  mediaType: GalleryMediaType;
  title: string;
  url: string;
  description: string;
  altText: string;
  thumbnailUrl: string;
  category: string; // ObjectId
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
}

export interface GallerySummary {
  totalItems: number;
  images: number;
  videos: number;
  active: number;
  inactive: number;
  featured: number;
}

export interface GalleryPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  summary?: GallerySummary;
}
