import { imageEntry, imageSrcSet, imageUrl } from "@/lib/images";

type Props = {
  /** Image key, e.g. "products/meridian-1" (see src/lib/images.ts). */
  src: string;
  alt: string;
  /** How wide the image is shown, so the browser can pick the right file, e.g. "(min-width: 1024px) 25vw, 50vw". */
  sizes: string;
  /** For the main image at the top of the page: loads first and is never lazy. */
  priority?: boolean;
  className?: string;
  draggable?: boolean;
};

/**
 * A responsive product image: AVIF for browsers that support it, WebP for the rest,
 * each in several widths. The width and height attributes reserve space, so nothing
 * jumps while it loads, and images below the fold load only as they come near.
 */
export function Img({ src, alt, sizes, priority = false, className, draggable }: Props) {
  const e = imageEntry(src);
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={imageSrcSet(src, "avif")} sizes={sizes} />
      <img
        src={imageUrl(src, 640)}
        srcSet={imageSrcSet(src, "webp")}
        sizes={sizes}
        width={e.w}
        height={e.h}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        draggable={draggable}
        className={className}
      />
    </picture>
  );
}
