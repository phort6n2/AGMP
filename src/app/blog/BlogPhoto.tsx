"use client";

import Image from "next/image";
import { useState } from "react";

export function BlogPhoto({
  image,
  fallback,
  featured,
}: {
  image?: string;
  fallback: string;
  featured: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const sizes = featured
    ? "(min-width: 1152px) 544px, (min-width: 1024px) 48vw, calc(100vw - 40px)"
    : "(min-width: 1152px) 350px, (min-width: 1024px) 32vw, (min-width: 640px) 50vw, 104px";

  // The adjacent title is the link's label; these editorial photos are illustrative.
  if (image && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        loading="lazy"
        decoding="async"
        ref={(node) => {
          if (node?.complete && node.naturalWidth === 0) setFailed(true);
        }}
        onError={() => setFailed(true)}
      />
    );
  }

  return <Image src={fallback} alt="" fill sizes={sizes} />;
}
