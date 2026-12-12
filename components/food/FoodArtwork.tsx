import type { Category } from "@/lib/types";

type FoodArtworkProps = {
  category: Category;
  variant?: string;
  className?: string;
};

/** Crisp custom vector illustrations for food categories and individual product variants. */
export function FoodArtwork({
  category,
  variant,
  className = "h-10 w-10",
}: FoodArtworkProps) {
  if (category === "burgers") {
    const isDouble =
      variant === "double-burger" ||
      variant === "double-bacon" ||
      variant === "smash-burger";
    const isCrispy = variant === "crispy-chicken";

    if (isDouble) {
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M9 17 C9 7, 39 7, 39 17 Z" fill="#e8a45a" />
          <ellipse cx="18" cy="11.5" rx="1.6" ry="0.9" fill="#fff8f0" />
          <ellipse cx="24" cy="9.5" rx="1.6" ry="0.9" fill="#fff8f0" />
          <ellipse cx="30" cy="12" rx="1.6" ry="0.9" fill="#fff8f0" />
          <path
            d="M8 18.5 Q13 22 18 18.5 T28 18.5 T40 18.5"
            stroke="#2f6f44"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect x="9" y="20.5" width="30" height="4.5" rx="2.2" fill="#5b3120" />
          <path d="M10 24.5 H38 L32 28.5 L26 24.5 L10 24.5 Z" fill="#f3c14b" />
          {variant === "double-bacon" && (
            <path
              d="M11 26.5 Q17 24.5 23 26.5 T37 26.5"
              stroke="#9f1219"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          )}
          <rect x="9" y="28" width="30" height="4.5" rx="2.2" fill="#4b2718" />
          <path d="M10 32 H38 L22 36 L16 32 Z" fill="#f3c14b" />
          <path
            d="M22 32.5 Q27 36 32 32.5"
            stroke="#c42b23"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M10 35.5 H38 Q38 41 24 41 Q10 41 10 35.5 Z" fill="#df974d" />
        </svg>
      );
    }

    if (isCrispy) {
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M9 21 C9 10, 39 10, 39 21 Z" fill="#e8a45a" />
          <ellipse cx="19" cy="15" rx="1.5" ry="0.9" fill="#fff8f0" />
          <ellipse cx="26" cy="13.5" rx="1.5" ry="0.9" fill="#fff8f0" />
          <path
            d="M8 23 Q13 27 18 23 T28 23 T40 23"
            stroke="#4f9463"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M8 27 Q11 24 15 26 Q20 23.5 25 26 Q31 23.5 36 26 Q39 24.5 40 28 Q38 33 34 32.5 Q24 34 14 32.5 Q9 33 8 27 Z"
            fill="#d98b3c"
          />
          <path d="M10 34.5 H38 Q38 40 24 40 Q10 40 10 34.5 Z" fill="#df974d" />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M9 22 C9 11, 39 11, 39 22 Z" fill="#e8a45a" />
        <ellipse cx="18" cy="16" rx="1.6" ry="1" fill="#fff8f0" />
        <ellipse cx="24" cy="13.5" rx="1.6" ry="1" fill="#fff8f0" />
        <ellipse cx="30" cy="16.5" rx="1.6" ry="1" fill="#fff8f0" />
        <path
          d="M8 24 Q13 28 18 24 T28 24 T40 24"
          stroke="#2f6f44"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path d="M10 26 H38 L33 31.5 L27 26.5 L10 26 Z" fill="#f3c14b" />
        <path
          d="M14 27 Q19 31.5 24 27"
          stroke="#c42b23"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect x="9" y="28.5" width="30" height="5.5" rx="2.75" fill="#5b3120" />
        <path d="M10 35 H38 Q38 40 24 40 Q10 40 10 35 Z" fill="#df974d" />
      </svg>
    );
  }

  switch (category) {
    case "pizza":
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M10 14 Q24 7 38 14 L35 19 Q24 13.5 13 19 Z" fill="#d98b3c" />
          <path d="M12.5 18.5 Q24 13 35.5 18.5 L24 41 Z" fill="#f5c956" />
          <circle cx="20.5" cy="23" r="2.8" fill="#c42b23" />
          <circle cx="28" cy="26" r="2.5" fill="#c42b23" />
          <circle cx="23.5" cy="32.5" r="2.3" fill="#c42b23" />
          <ellipse
            cx="26.5"
            cy="20"
            rx="3.2"
            ry="1.6"
            transform="rotate(-22 26.5 20)"
            fill="#2f6f44"
          />
        </svg>
      );
    case "bowls":
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <ellipse cx="18" cy="20" rx="6" ry="5" fill="#2f6f44" />
          <ellipse cx="29" cy="19" rx="6.5" ry="5" fill="#4f9463" />
          <circle cx="23.5" cy="18" r="4.5" fill="#f3c14b" />
          <circle cx="32" cy="22" r="3" fill="#c42b23" />
          <path
            d="M9 23 H39 C39 34, 33 39, 24 39 C15 39, 9 34, 9 23 Z"
            fill="#1c1410"
          />
          <path d="M11 23 H37" stroke="#fff8f0" strokeOpacity="0.25" strokeWidth="1.5" />
          <rect x="18" y="38" width="12" height="3" rx="1.5" fill="#6b5a4c" />
        </svg>
      );
    case "sides":
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <rect x="13" y="10" width="4" height="16" rx="1.5" transform="rotate(-10 15 18)" fill="#f3c452" />
          <rect x="19" y="8" width="4" height="18" rx="1.5" fill="#f7d36a" />
          <rect x="25" y="9" width="4" height="17" rx="1.5" transform="rotate(6 27 17)" fill="#eeb940" />
          <rect x="30" y="11" width="4" height="15" rx="1.5" transform="rotate(14 32 18)" fill="#f5cb5c" />
          <path d="M11 22 Q24 27 37 22 L34 40 H14 Z" fill="#c42b23" />
          <circle cx="24" cy="31" r="3.5" fill="#fff8f0" fillOpacity="0.92" />
          <path d="M22 31 H26" stroke="#2f6f44" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "drinks":
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M27 8 L31 15" stroke="#c42b23" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M15 16 H33 L30 40 H18 Z" fill="#efe4d6" stroke="#e2d3c2" strokeWidth="1.5" />
          <path d="M16.2 22 H31.8 L30 39 H18 Z" fill="#4f9463" fillOpacity="0.88" />
          <rect x="19" y="24" width="4.5" height="4.5" rx="1" transform="rotate(12 21 26)" fill="#fff8f0" fillOpacity="0.7" />
          <rect x="25" y="27" width="4.5" height="4.5" rx="1" transform="rotate(-10 27 29)" fill="#fff8f0" fillOpacity="0.65" />
          <path d="M14 16 H34" stroke="#1c1410" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "desserts":
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <circle cx="24" cy="25" r="13.5" fill="#d39257" />
          <circle cx="24" cy="25" r="11.5" fill="#dfa269" />
          <circle cx="19" cy="21" r="2.4" fill="#3a2318" />
          <circle cx="29.5" cy="22.5" r="2.2" fill="#3a2318" />
          <circle cx="21" cy="30.5" r="2.5" fill="#3a2318" />
          <circle cx="28.5" cy="30" r="2" fill="#3a2318" />
          <path
            d="M17 17.5 Q22 14.5 28 16.5"
            stroke="#fff8f0"
            strokeWidth="1.8"
            strokeOpacity="0.7"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
