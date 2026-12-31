import React from "react";
import { VENUE_IMAGES } from "@/data/siteConfig";
import { cn } from "@/lib/utils";

/**
 * Splits any text containing "GO.Land" and wraps every token in <bdi dir="ltr">
 * so Hebrew RTL text never reverses "GO.Land" or moves its period.
 */
export function BrandText({ text }: { text: string }) {
  const parts = text.split(/(GO\.Land)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part === "GO.Land" ? (
          <bdi
            key={idx}
            dir="ltr"
            className="inline-block font-bold tracking-[-0.015em]"
          >
            GO.Land
          </bdi>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

/**
 * Circular wooden/brass mountain-lodge crest mark echoing the brief's circular logo frames.
 */
export function LodgeCrest({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-[#d9922c]/70 bg-gradient-to-br from-[#3b291c] via-[#261a12] to-[#1a130d] shadow-[0_6px_18px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,222,165,0.3)]",
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="size-7">
        {/* Stylized Golan rolling basalt hills */}
        <path
          d="M5 27 C11 19, 17 22, 22 16 C27 11, 31 18, 35 23 L35 31 L5 31 Z"
          fill="#384e3c"
          stroke="#f3be5e"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Golden sunset arc */}
        <circle cx="26" cy="12.5" r="3.4" fill="#f3be5e" />
        {/* Warm pin silhouette crown */}
        <circle cx="14" cy="14" r="1.8" fill="#fbf7ef" />
        <path
          d="M12.2 26 C12.2 22, 12.8 18.5, 14 16.5 C15.2 18.5, 15.8 22, 15.8 26 Z"
          fill="#fbf7ef"
          opacity="0.9"
        />
      </svg>
    </span>
  );
}

/**
 * Artisanal watercolor/ink olive sprig ornament (multiply-blended over warm parchment cards).
 */
export function OliveSprigDivider({
  className,
  darkSurface = false,
}: {
  className?: string;
  darkSurface?: boolean;
}) {
  if (darkSurface) {
    return (
      <div className={cn("flex items-center gap-4", className)} aria-hidden="true">
        <div className="brush-divider flex-1" />
        <svg viewBox="0 0 64 20" className="h-5 w-16 shrink-0 text-[#86a678]/85">
          <path
            d="M4 10 Q32 8 60 10"
            fill="none"
            stroke="#9c6a3e"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <ellipse cx="18" cy="6" rx="6" ry="2.6" transform="rotate(-24 18 6)" fill="currentColor" />
          <ellipse cx="26" cy="14" rx="5.5" ry="2.4" transform="rotate(20 26 14)" fill="currentColor" />
          <ellipse cx="38" cy="5.5" rx="6" ry="2.5" transform="rotate(-18 38 5.5)" fill="currentColor" />
          <ellipse cx="47" cy="13.5" rx="5.5" ry="2.4" transform="rotate(18 47 13.5)" fill="currentColor" />
        </svg>
        <div className="brush-divider flex-1" />
      </div>
    );
  }
  return (
    <div className={cn("flex items-center justify-center py-1", className)} aria-hidden="true">
      <img
        src={VENUE_IMAGES.oliveSprig}
        alt=""
        className="olive-ornament h-11 w-auto max-w-[200px] object-contain opacity-90"
        loading="lazy"
      />
    </div>
  );
}
