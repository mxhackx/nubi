import Image, { type ImageProps } from "next/image";

/* Photo — next/image avec la qualité du site par défaut */
export function Photo({ quality = 90, alt, ...props }: ImageProps) {
  return <Image quality={quality} alt={alt} {...props} />;
}
