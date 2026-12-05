import { useState } from "react";
import { PRODUCT_IMAGES } from "../data/productImages";

/**
 * Product photo with a designed fallback tile (soft tint + emoji)
 * so a failed image never breaks the layout.
 */
export default function ProductImage({ product, className = "" }) {
  const [failed, setFailed] = useState(false);
  const src = PRODUCT_IMAGES[product.id];

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{
          background: `linear-gradient(135deg, ${product.gradient[0]}22, ${product.gradient[1]}55)`,
        }}
        aria-hidden="true"
      >
        <span className="text-4xl opacity-70">{product.emoji}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`img-fade ${className}`}
    />
  );
}
