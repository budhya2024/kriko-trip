import Image from "next/image";
import { cn } from "@/lib/utils";

interface PackageGalleryProps {
  title: string;
  images: string[];
}

const TILE = "relative w-full h-full rounded-md overflow-hidden bg-gray-100 group";
const IMAGE = "object-cover group-hover:scale-102 transition-transform duration-500";

function GalleryTile({ src, alt, sizes, className }: { src: string; alt: string; sizes: string; className?: string }) {
  return (
    <div className={cn(TILE, className)}>
      <Image src={src} alt={alt} fill priority sizes={sizes} className={IMAGE} />
    </div>
  );
}

export default function PackageGallery({ title, images }: PackageGalleryProps) {
  const [main, second, third, fourth] = images;
  if (!main) {
    return null;
  }

  return (
    <div
      className={cn(
        "grid gap-2 sm:gap-3.5 h-[220px] xs:h-[270px] sm:h-[380px] md:h-[430px]",
        second ? "grid-cols-2" : "grid-cols-1",
      )}
    >
      <GalleryTile src={main} alt={`${title} - photo 1`} sizes="(max-width: 1024px) 100vw, 920px" />
      {second && (
        <div className={cn("grid gap-2 sm:gap-3.5 h-full", third ? "grid-cols-2 grid-rows-2" : "grid-cols-1")}>
          <GalleryTile
            src={second}
            alt={`${title} - photo 2`}
            sizes="(max-width: 1024px) 50vw, 460px"
            className={third ? "col-span-2" : undefined}
          />
          {third && (
            <GalleryTile
              src={third}
              alt={`${title} - photo 3`}
              sizes="(max-width: 1024px) 25vw, 230px"
              className={fourth ? undefined : "col-span-2"}
            />
          )}
          {fourth && <GalleryTile src={fourth} alt={`${title} - photo 4`} sizes="(max-width: 1024px) 25vw, 230px" />}
        </div>
      )}
    </div>
  );
}
