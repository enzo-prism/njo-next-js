import Image from "next/image";
import type { CommunityPostImage } from "@/data/community-posts";

type Props = {
  image: CommunityPostImage;
  priority?: boolean;
  sizes: string;
  className?: string;
};

export function CommunityPostGraphic({ image, priority = false, sizes, className }: Props) {
  const imgClassName = className ?? "h-auto w-full object-contain";

  if (image.fallbackSrc) {
    return (
      <picture className="block">
        <source srcSet={image.src} type="image/webp" />
        <img
          src={image.fallbackSrc}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          decoding="async"
          className={imgClassName}
        />
      </picture>
    );
  }

  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      priority={priority}
      sizes={sizes}
      className={imgClassName}
    />
  );
}
