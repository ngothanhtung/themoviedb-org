"use client";

import * as React from "react";

interface MovieImageProps extends React.ComponentPropsWithoutRef<"img"> {
  fallbackSrc?: string;
}

export function MovieImage({
  src,
  alt,
  fallbackSrc = "https://placehold.co/500x750/303030/ffffff?text=No+Image",
  className,
  ...props
}: MovieImageProps) {
  const [imgSrc, setImgSrc] = React.useState(src);

  React.useEffect(() => {
    setImgSrc(src);
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
      className={className}
      {...props}
    />
  );
}
