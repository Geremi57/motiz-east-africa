import { useState, type ImgHTMLAttributes } from "react";
import { ImageOff } from "lucide-react";
import { groupMedia } from "@/lib/group-media";

export function GroupImage({ src, alt, className, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failedSource, setFailedSource] = useState<string>();
  const [fallbackFailed, setFallbackFailed] = useState(false);
  const failed = !src || src === failedSource;
  if (failed && fallbackFailed) return <div role="img" aria-label={alt || "Group photo unavailable"} className={`${className ?? ""} flex items-center justify-center bg-muted text-muted-foreground`}><ImageOff className="h-8 w-8" /></div>;
  return <img {...props} src={failed ? groupMedia.meet : src} alt={alt ?? ""} className={className} onError={() => failed ? setFallbackFailed(true) : setFailedSource(src)} />;
}