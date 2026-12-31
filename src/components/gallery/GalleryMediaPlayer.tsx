import { useState } from 'react';
import { Film, Play } from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import { isTrustedEmbedUrl, parseVideoUrl } from '../../utils/galleryHelpers';
import type { GalleryMediaType, GalleryVideoProvider } from '../../types/gallery';

interface GalleryMediaPlayerProps {
  mediaType: GalleryMediaType;
  url: string;
  embedUrl?: string;
  videoProvider?: GalleryVideoProvider;
  thumbnailUrl?: string;
  title: string;
  altText?: string;
  /** When true, renders the live video player instead of a static thumbnail poster */
  interactive?: boolean;
  className?: string;
}

export function GalleryMediaPlayer({
  mediaType,
  url,
  embedUrl,
  videoProvider,
  thumbnailUrl,
  title,
  altText,
  interactive = false,
  className = 'w-full h-full object-cover',
}: GalleryMediaPlayerProps) {
  const [videoFailed, setVideoFailed] = useState(false);

  if (mediaType === 'IMAGE') {
    return (
      <SafeImage
        src={url}
        alt={altText || title}
        loading={interactive ? 'eager' : 'lazy'}
        className={className}
        fallbackLabel={title || 'Image unavailable'}
      />
    );
  }

  // VIDEO: parse safely if embedUrl or provider not precomputed
  const parsed = parseVideoUrl(url);
  const resolvedProvider = videoProvider ?? parsed.provider;
  const resolvedEmbedUrl = embedUrl || parsed.embedUrl;
  const resolvedPoster = thumbnailUrl || parsed.autoThumbnailUrl || '';

  if (!interactive) {
    return (
      <div className="relative w-full h-full bg-[#24130D]">
        {resolvedPoster ? (
          <SafeImage
            src={resolvedPoster}
            alt={altText || title}
            loading="lazy"
            className="w-full h-full object-cover opacity-90"
            fallbackLabel=""
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#35251D] to-[#24130D] text-[#F3E4BE] p-4">
            <Film className="w-8 h-8 mb-1.5 text-[#D4A64A]" />
            <span className="text-[11px] font-medium text-center line-clamp-1">
              {resolvedProvider || 'VIDEO'}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
          <span className="w-12 h-12 rounded-full bg-white/90 text-[#701F27] flex items-center justify-center shadow-md">
            <Play className="w-5 h-5 fill-[#701F27] ml-0.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    );
  }

  if (videoFailed || !resolvedProvider) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#24130D] text-[#F3E4BE] p-6 text-center gap-2">
        <Film className="w-10 h-10 text-[#D4A64A]" />
        <p className="font-display text-lg font-semibold text-white">Video Unavailable</p>
        <p className="text-xs text-[#FFF9F0]/75 max-w-md">
          {parsed.reason || 'This video URL cannot be played safely right now.'}
        </p>
      </div>
    );
  }

  if (resolvedProvider === 'YOUTUBE' || resolvedProvider === 'VIMEO') {
    if (!isTrustedEmbedUrl(resolvedEmbedUrl)) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#24130D] text-[#F3E4BE] p-6 text-center gap-2">
          <Film className="w-10 h-10 text-[#D4A64A]" />
          <p className="text-sm font-semibold text-white">Untrusted embed URL blocked</p>
          <p className="text-xs text-[#FFF9F0]/75">Only YouTube and Vimeo embeds are permitted.</p>
        </div>
      );
    }

    return (
      <iframe
        src={resolvedEmbedUrl}
        title={altText || title}
        className="w-full h-full border-0 bg-black"
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      />
    );
  }

  // DIRECT HTML5 Video (MP4 / WebM / OGG)
  return (
    <video
      src={url}
      poster={resolvedPoster || undefined}
      controls
      playsInline
      preload="metadata"
      aria-label={altText || title}
      onError={() => setVideoFailed(true)}
      className="w-full h-full bg-black object-contain"
    >
      Your browser does not support HTML5 video playback.
    </video>
  );
}
